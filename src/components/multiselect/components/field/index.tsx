import { FC, KeyboardEvent, MouseEvent, forwardRef, useCallback, useEffect, useMemo, useState } from "react";

import { getClassName, isNotNullish, isNullish, isNullOrEmpty } from "@bodynarf/utils";

import { ElementSize } from "@bbr/types";
import { getFieldAriaAttributes, getFieldHintId, getStyleClassName, mapDataAttributes, shouldOpenUpward } from "@bbr/utils";
import { ElementRef, getTabStopIndex, useComponentOutsideClick, useElementRef, useIsomorphicLayoutEffect, useKeyboardNavigation, useMergeRefs } from "@bbr/hooks";
import Search from "@bbr/components/search";
import InternalHint from "@bbr/components/primitives/internal/hint";

import { MultiselectItem as MultiselectItemModel, MultiselectProps, MultiselectResultAsChipDisplayConfig } from "../../types";
import MultiselectItem from "../item";
import MultiselectLabel from "../label/component";
import ChipsLabel from "../label/components/chips";

/** Props of the multiselect field: everything of {@link MultiselectProps} but the label, which the wrapper renders */
export type MultiselectFieldProps = Omit<MultiselectProps, "label"> & {
    /** Identifier of the trigger: the label and the hint refer to it */
    id: string;
};

/** Selector of the item elements inside the list */
const itemSelector = ".bbr-multiselect__item";

/** Item the focus lands on when the list is opened from the keyboard */
type PendingFocus = "selected" | "last";

/** Multiselect component: a trigger and the list of items with checkboxes */
const MultiselectField = forwardRef<HTMLElement, MultiselectFieldProps>(function MultiselectField(props, ref) {
    const {
        id, name, required, autoFocus, onFocus, onBlur,
        items, onChange, onClear, clearLabel = "Clear selection",
        value, defaultValue,
        hideOnOuterClick = true, listMaxHeight,
        placeholder = "",
        noDataText = "No items found", selectionCaption = "{0} items selected", noDataByQuery = "No items found by specified search",
        compact = false, disabled = false, searchable = false,

        validationState,

        className, title, data,
        hint,

        checkboxConfig,
        searchPlaceholder = "Search...",
        resultDisplayConfig = "default",
    } = props;

    const [isListVisible, setListVisible] = useState<boolean>(false);
    const [selectedItems, setSelectedItems] = useState<Array<string>>(
        () => defaultValue ?? items.filter(({ selected }) => selected).map(({ id }) => id)
    );
    const [isOpenUp, setIsOpenUp] = useState<boolean>(false);
    const [pendingFocus, setPendingFocus] = useState<PendingFocus | null>(null);

    const containerRef = useElementRef<HTMLDivElement>();
    const triggerRef = useElementRef<HTMLElement>();
    const listRef = useElementRef<HTMLUListElement>();
    const menuRef = useElementRef<HTMLDivElement>();
    const mergedTriggerRef = useMergeRefs<HTMLElement>([ref, triggerRef]);

    const isControlled = isNotNullish(value);
    const effectiveSelection = isControlled
        ? value
        : selectedItems;

    const setItemSelected = useCallback(
        (itemId: string, selected: boolean): void => {
            if (!isControlled) {
                setSelectedItems(current =>
                    selected
                        ? current.includes(itemId) ? current : [...current, itemId]
                        : current.filter(x => x !== itemId)
                );
            }
        },
        [isControlled]
    );

    const { handleKeyDown: handleListNavigation } = useKeyboardNavigation({
        containerRef: listRef,
        itemSelector: itemSelector,
        orientation: "vertical",
    });

    const onItemClick = useCallback(
        (item: MultiselectItemModel) => {
            setItemSelected(item.id, !effectiveSelection.includes(item.id));

            onChange(item, !effectiveSelection.includes(item.id));
        },
        [onChange, effectiveSelection, setItemSelected]
    );

    const onItemSelectChange = useCallback(
        (item: MultiselectItemModel, selected: boolean) => {
            setItemSelected(item.id, selected);

            onChange(item, selected);
        },
        [onChange, setItemSelected]
    );

    const onTagRemove = useCallback(
        (item: MultiselectItemModel) => {
            setItemSelected(item.id, false);

            onChange(item, false);
        },
        [onChange, setItemSelected]
    );

    const closeList = useCallback(
        (): void => setListVisible(false),
        []
    );

    const openList = useCallback(
        (): void => setListVisible(true),
        []
    );

    const clearSelection = useCallback(
        (): void => {
            if (!isControlled) {
                setSelectedItems([]);
            }

            onClear?.();
        },
        [isControlled, onClear]
    );

    const onLabelClick = useCallback(
        (event: MouseEvent<HTMLElement>): void => {
            if (disabled) {
                return;
            }

            const target = event.target as HTMLElement;

            if (isNullish(target)) {
                return;
            }

            if (target.classList.contains("bi-plus-lg")) {
                clearSelection();
            } else {
                setListVisible(state => !state);
            }
        },
        [clearSelection, disabled]
    );

    const onTriggerKeyDown = useCallback(
        (event: KeyboardEvent<HTMLElement>): void => {
            if (disabled) {
                return;
            }

            if (event.key === "ArrowDown" || event.key === "ArrowUp") {
                event.preventDefault();

                if (!isListVisible) {
                    openList();
                }

                setPendingFocus(event.key === "ArrowUp" ? "last" : "selected");
            } else if (event.key === "Escape" && isListVisible) {
                event.preventDefault();

                closeList();
            } else if (
                (event.key === "Delete" || event.key === "Backspace")
                && isNotNullish(onClear) && effectiveSelection.length > 0
            ) {
                event.preventDefault();

                clearSelection();
            }
        },
        [disabled, isListVisible, openList, closeList, onClear, effectiveSelection.length, clearSelection]
    );

    const onListKeyDown = useCallback(
        (event: KeyboardEvent<HTMLUListElement>): void => {
            handleListNavigation(event);

            if (event.defaultPrevented) {
                return;
            }

            const focusedItem = (event.target as HTMLElement).closest<HTMLElement>(itemSelector);

            if (isNullish(focusedItem) || event.target !== focusedItem) {
                // Not an item row: the checkbox of the item, when it has the focus, handles the keys itself
                return;
            }

            if (event.key === "Enter" || event.key === " ") {
                const item = items.find(({ id }) => id === focusedItem.dataset["multiselectItemId"]);

                if (isNotNullish(item)) {
                    event.preventDefault();

                    onItemClick(item);
                }
            } else if (event.key === "Escape") {
                event.preventDefault();

                closeList();
                triggerRef.current?.focus();
            } else if (event.key === "Tab") {
                closeList();
            }
        },
        [handleListNavigation, items, onItemClick, closeList, triggerRef]
    );

    // The list is measured as soon as it is shown, before the frame is painted: its real height
    // decides whether it opens upward
    useIsomorphicLayoutEffect(() => {
        if (isListVisible && !isNullish(containerRef.current)) {
            setIsOpenUp(shouldOpenUpward(containerRef.current, menuRef.current));
        }
    }, [isListVisible, containerRef, menuRef]);

    // Runs after the commit that shows the list: a hidden item cannot be focused
    useEffect(() => {
        if (!isListVisible || isNullish(pendingFocus)) {
            return;
        }

        const elements = listRef.current === null
            ? []
            : Array.from(listRef.current.querySelectorAll<HTMLElement>(itemSelector));

        const target = pendingFocus === "last"
            ? elements[elements.length - 1]
            : (elements.find(element => element.getAttribute("aria-selected") === "true") ?? elements[0]);

        target?.focus();
        setPendingFocus(null);
    }, [isListVisible, pendingFocus, listRef]);

    useComponentOutsideClick({
        selector: `[data-dropdown-id="${id}"]`,
        enabled: isListVisible,
        onOutsideClick: closeList,
        listening: hideOnOuterClick,
    });

    const listboxId = `${id}-listbox`;

    const classNames: string = getClassName([
        "bbr-multiselect",
        "bbr-dropdown",
        className,
        disabled ? "bbr-dropdown--disabled" : "",
        compact ? "bbr-dropdown--compact" : "",
        isListVisible ? "is-active" : "",
        isNullOrEmpty(listMaxHeight) ? "bbr-dropdown--height-default" : "",
        isOpenUp ? "is-up" : "",
        "dropdown",
    ]);

    const labelComponentClassName = getStyleClassName(undefined, validationState);
    const selectedItemsCount = effectiveSelection.length;

    const dataAttributes = mapDataAttributes(data);

    const fieldAriaAttributes = getFieldAriaAttributes(id, { hint, validationState });

    const deselectable = isNotNullish(onClear);

    const isChipsMode = resultDisplayConfig !== "default";
    const chipConfig = isChipsMode ? resultDisplayConfig as MultiselectResultAsChipDisplayConfig : undefined;

    const selectedItemModels = isChipsMode
        ? effectiveSelection
            .map(id => items.find(item => item.id === id))
            .filter(isNotNullish)
        : [];

    return (
        <>
            <div
                key={id}

                {...dataAttributes}

                title={title}
                ref={containerRef}
                data-dropdown-id={id}
                className={classNames}
            >
                {isChipsMode && !isNullish(chipConfig)
                    ? (
                        <ChipsLabel
                            id={id}
                            onBlur={onBlur}
                            name={name ?? id}
                            onFocus={onFocus}
                            disabled={disabled}
                            required={required}
                            caption={placeholder}
                            listboxId={listboxId}
                            autoFocus={autoFocus}
                            ref={mergedTriggerRef}
                            onClick={onLabelClick}
                            onRemove={onTagRemove}
                            clearLabel={clearLabel}
                            chipConfig={chipConfig}
                            onClear={clearSelection}
                            deselectable={deselectable}
                            onKeyDown={onTriggerKeyDown}
                            isListVisible={isListVisible}
                            selectedItems={selectedItemModels}
                            className={labelComponentClassName}
                            selectionCaption={selectionCaption}
                            selectedItemsCount={selectedItemsCount}
                            fieldAriaAttributes={fieldAriaAttributes}
                        />
                    )
                    : (
                        <MultiselectLabel
                            id={id}
                            onBlur={onBlur}
                            name={name ?? id}
                            onFocus={onFocus}
                            disabled={disabled}
                            required={required}
                            caption={placeholder}
                            listboxId={listboxId}
                            autoFocus={autoFocus}
                            ref={mergedTriggerRef}
                            onClick={onLabelClick}
                            deselectable={deselectable}
                            onKeyDown={onTriggerKeyDown}
                            isListVisible={isListVisible}
                            className={labelComponentClassName}
                            selectionCaption={selectionCaption}
                            selectedItemsCount={selectedItemsCount}
                            fieldAriaAttributes={fieldAriaAttributes}
                        />
                    )}
                {/* The trigger is a button: the selection goes with the form by these fields */}
                {effectiveSelection.map(itemId =>
                    <input
                        key={itemId}

                        type="hidden"
                        value={itemId}
                        name={name ?? id}
                    />
                )}
                <div
                    ref={menuRef}
                    className="dropdown-menu"
                >
                    {/* Mounted while the list is open: the search is reset by every close */}
                    {isListVisible
                        ? (
                            <DropdownContent
                                id={id}
                                items={items}
                                listRef={listRef}
                                listboxId={listboxId}
                                searchable={searchable}
                                noDataText={noDataText}
                                onKeyDown={onListKeyDown}
                                onItemClick={onItemClick}
                                noDataByQuery={noDataByQuery}
                                listMaxHeight={listMaxHeight}
                                checkboxConfig={checkboxConfig}
                                selectedItems={effectiveSelection}
                                searchPlaceholder={searchPlaceholder}
                                onItemSelectChange={onItemSelectChange}
                            />
                        )
                        : null}
                </div>
            </div>

            <InternalHint
                hint={hint}
                id={getFieldHintId(id)}
                validationState={validationState}
            />
        </>
    );
});

export default MultiselectField;

/** Props of the items list with the search field */
type DropdownContentProps = Pick<
    MultiselectProps,
    | "items" | "noDataText" | "listMaxHeight"
    | "noDataByQuery" | "checkboxConfig" | "searchable"
    | "searchPlaceholder"
> & {
    /** Identifier of the component root */
    id: string;

    /** Identifier of the listbox */
    listboxId: string;

    /** Ref of the items list */
    listRef: ElementRef<HTMLUListElement>;

    /** Array of selected items identifiers */
    selectedItems: Array<string>;

    /**
     * Item click handler
     * @param item Item, where event was raised
     */
    onItemClick: (item: MultiselectItemModel) => void;

    /**
     * Item selection change event handler
     * @param item Changed item
     * @param selected New select value
     */
    onItemSelectChange: (item: MultiselectItemModel, selected: boolean) => void;

    /** Key down handler of the list */
    onKeyDown: (event: KeyboardEvent<HTMLUListElement>) => void;
};

/** Items of the multiselect, with the search field above them */
const DropdownContent: FC<DropdownContentProps> = ({
    noDataText, id, listMaxHeight, noDataByQuery,
    items, selectedItems,
    listboxId, listRef, onKeyDown,
    onItemClick, onItemSelectChange, searchable = false,
    checkboxConfig, searchPlaceholder = "Search...",
}) => {
    const [search, setSearch] = useState("");

    const filteredItems = useMemo(
        () => isNullOrEmpty(search)
            ? items
            : items.filter(({ displayValue }) => displayValue.toLocaleLowerCase().includes(search.toLocaleLowerCase())),
        [items, search]
    );

    /** Index of the item that stays in the Tab order */
    const tabStopIndex = useMemo(
        () => getTabStopIndex(filteredItems.map(item => ({ selected: selectedItems.includes(item.id) }))),
        [filteredItems, selectedItems]
    );

    const searchElement = searchable
        ? (
            <div className="mx-2 my-1">
                <Search
                    onSearch={setSearch}
                    searchType="byTyping"
                    size={ElementSize.Small}
                    caption={searchPlaceholder}
                />
            </div>
        )
        : null;

    if (items.length === 0) {
        return (
            <span className="dropdown-content dropdown-item is-italic has-text-grey">
                {noDataText}
            </span>
        );
    }

    if (filteredItems.length === 0) {
        return (
            <div
                className="dropdown-content"
                style={{ maxHeight: listMaxHeight }}
            >
                {searchElement}
                <span className="dropdown-item is-italic has-text-grey">
                    {noDataByQuery}
                </span>
            </div>
        );
    }

    return (
        <div
            className="dropdown-content"
            style={{ maxHeight: listMaxHeight }}
        >
            {searchElement}
            <ul
                ref={listRef}
                role="listbox"
                id={listboxId}
                onKeyDown={onKeyDown}
                aria-multiselectable="true"
            >
                {filteredItems.map((item, index) =>
                    <MultiselectItem
                        key={item.id}

                        item={item}
                        rootId={id}
                        onItemClick={onItemClick}
                        onChange={onItemSelectChange}
                        checkboxConfig={checkboxConfig}
                        tabStop={index === tabStopIndex}
                        selected={selectedItems.includes(item.id)}
                    />
                )}
            </ul>
        </div>
    );
};
