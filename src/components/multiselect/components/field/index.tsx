import { type FC, type KeyboardEvent, type MouseEvent, forwardRef, useCallback, useEffect, useMemo, useRef, useState } from "react";

import { getClassName, isNotNullish, isNullish, isNullOrEmpty } from "@bodynarf/utils";

import { ElementSize } from "@bbr/types";
import { getFieldAriaAttributes, getFieldHintId, getStyleClassName, mapDataAttributes, shouldOpenUpward } from "@bbr/utils";
import {
    type ElementRef,
    getTabStopIndex,
    moveFocusByTabFrom,
    useComponentOutsideClick,
    useElementRef,
    useIsomorphicLayoutEffect,
    useKeyboardNavigation,
    useMergeRefs
} from "@bbr/hooks";
import Search from "@bbr/components/search";
import { dropdownSelector } from "@bbr/internalComponent/dropdownSelector";
import InternalHint from "@bbr/components/primitives/internal/hint";

import type { MultiselectItem as MultiselectItemModel, MultiselectProps } from "../../types";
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

/** A request to move the focus: a new object each time the target changes, so each one is handled once */
type FocusRequest = { target: PendingFocus };

/** Multiselect component: a trigger and the list of items with checkboxes */
const MultiselectField = forwardRef<HTMLElement, MultiselectFieldProps>(function MultiselectField(props, ref) {
    const {
        id,
        name,
        required,
        autoFocus,
        onFocus,
        onBlur,
        items,
        onChange,
        onClear,
        clearLabel = "Clear selection",
        value,
        defaultValue,
        hideOnOuterClick = true,
        listMaxHeight,
        placeholder = "",
        noDataText = "No items found",
        selectionCaption = "{0} items selected",
        noDataByQuery = "No items found by specified search",
        compact = false,
        disabled = false,
        searchable = false,

        validationState,

        className,
        title,
        data,
        hint,

        checkboxConfig,
        searchPlaceholder = "Search...",
        resultDisplayConfig = "default"
    } = props;

    const chipConfig = resultDisplayConfig === "default" ? undefined : resultDisplayConfig;
    const isChipsMode = isNotNullish(chipConfig);
    const isControlled = isNotNullish(value);

    const [isListVisible, setListVisible] = useState<boolean>(false);
    const [selectedItems, setSelectedItems] = useState<Array<string>>(
        () => defaultValue ?? items.filter(({ selected }) => selected).map(({ id }) => id)
    );
    const [isOpenUp, setIsOpenUp] = useState<boolean>(false);
    const [focusRequest, setFocusRequest] = useState<FocusRequest | null>(null);
    const handledFocusRequestRef = useRef<FocusRequest | null>(null);

    const containerRef = useElementRef<HTMLDivElement>();
    const triggerRef = useElementRef<HTMLElement>();
    const listRef = useElementRef<HTMLUListElement>();
    const menuRef = useElementRef<HTMLDivElement>();
    const mergedTriggerRef = useMergeRefs<HTMLElement>([ref, triggerRef]);

    const effectiveSelection = useMemo(
        () => Array.from(new Set(isControlled ? value : selectedItems)),
        [isControlled, value, selectedItems]
    );

    const needsIndex = useMemo(() => isChipsMode || isListVisible, [isChipsMode, isListVisible]);
    const itemsById = useMemo(() => {
        if (!needsIndex) {
            return undefined;
        }

        const index = new Map<string, MultiselectItemModel>();

        // Keep the first match, as with Array.find, even for duplicate identifiers.
        for (const item of items) {
            if (!index.has(item.id)) {
                index.set(item.id, item);
            }
        }

        return index;
    }, [needsIndex, items]);
    const options = useMemo(
        () => (itemsById && itemsById.size !== items.length ? Array.from(itemsById.values()) : items),
        [items, itemsById]
    );
    const selectedItemModels = useMemo(
        () => (!isChipsMode || isNullish(itemsById) ? [] : effectiveSelection.map((id) => itemsById.get(id)).filter(isNotNullish)),
        [effectiveSelection, itemsById, isChipsMode]
    );

    const setItemSelected = useCallback(
        (itemId: string, selected: boolean): void => {
            if (!isControlled) {
                setSelectedItems((current) =>
                    selected ? (current.includes(itemId) ? current : [...current, itemId]) : current.filter((x) => x !== itemId)
                );
            }
        },
        [isControlled]
    );

    const { handleKeyDown: handleListNavigation } = useKeyboardNavigation({
        containerRef: listRef,
        itemSelector: itemSelector,
        orientation: "vertical"
    });

    const onItemSelectChange = useCallback(
        (item: MultiselectItemModel, selected: boolean) => {
            if (disabled) {
                return;
            }

            setItemSelected(item.id, selected);
            onChange(item, selected);
        },
        [disabled, onChange, setItemSelected]
    );

    const onItemClick = useCallback(
        (item: MultiselectItemModel) => onItemSelectChange(item, !effectiveSelection.includes(item.id)),
        [effectiveSelection, onItemSelectChange]
    );

    const onTagRemove = useCallback((item: MultiselectItemModel) => onItemSelectChange(item, false), [onItemSelectChange]);

    const closeList = useCallback((): void => {
        setListVisible(false);
        setFocusRequest(null);
    }, []);

    const openList = useCallback((): void => setListVisible(true), []);

    const clearSelection = useCallback((): void => {
        if (disabled) {
            return;
        }

        if (!isControlled) {
            setSelectedItems([]);
        }

        onClear?.();
    }, [disabled, isControlled, onClear]);

    const onLabelClick = useCallback(
        (event: MouseEvent<HTMLElement>): void => {
            if (disabled) {
                return;
            }

            if (event.target instanceof Element && event.currentTarget.contains(event.target.closest('[data-dropdown-action="clear"]'))) {
                clearSelection();
            } else {
                setFocusRequest(null);
                setListVisible((state) => !state);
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

                const target = event.key === "ArrowUp" ? "last" : "selected";

                setFocusRequest({ target });
            } else if (event.key === "Escape" && isListVisible) {
                event.preventDefault();

                closeList();
            } else if ((event.key === "Delete" || event.key === "Backspace") && isNotNullish(onClear) && effectiveSelection.length > 0) {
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
                const itemId = focusedItem.dataset["multiselectItemId"];
                const item = isNullish(itemId) ? undefined : itemsById?.get(itemId);

                if (isNotNullish(item)) {
                    event.preventDefault();

                    onItemClick(item);
                }
            } else if (event.key === "Escape") {
                event.preventDefault();

                closeList();
                triggerRef.current?.focus();
            } else if (event.key === "Tab") {
                moveFocusByTabFrom(triggerRef.current, event, menuRef.current);
                closeList();
            }
        },
        [handleListNavigation, itemsById, onItemClick, closeList, triggerRef, menuRef]
    );

    // The list is measured as soon as it is shown, before the frame is painted: its real height
    // decides whether it opens upward
    useIsomorphicLayoutEffect(() => {
        if (isListVisible && !isNullish(containerRef.current)) {
            setIsOpenUp(shouldOpenUpward(containerRef.current, menuRef.current));
        }
    }, [isListVisible, containerRef, menuRef, items, listMaxHeight]);

    // Runs after the commit that shows the list: a hidden item cannot be focused
    useEffect(() => {
        if (!isListVisible || isNullish(focusRequest) || focusRequest === handledFocusRequestRef.current) {
            return;
        }

        if (document.activeElement !== triggerRef.current) {
            handledFocusRequestRef.current = focusRequest;
            return;
        }

        const elements = listRef.current === null ? [] : Array.from(listRef.current.querySelectorAll<HTMLElement>(itemSelector));

        const target =
            focusRequest.target === "last"
                ? elements[elements.length - 1]
                : (elements.find((element) => element.getAttribute("aria-selected") === "true") ?? elements[0]);

        if (target) {
            handledFocusRequestRef.current = focusRequest;
            target.focus();
        }
    }, [isListVisible, focusRequest, listRef, triggerRef, items]);

    useComponentOutsideClick({
        selector: dropdownSelector(id),
        enabled: isListVisible,
        onOutsideClick: closeList,
        listening: hideOnOuterClick
    });

    const listboxId = `${id}-listbox`;

    if (disabled && isListVisible) {
        setListVisible(false);
        setFocusRequest(null);
    }

    const classNames: string = getClassName([
        "bbr-multiselect",
        "bbr-dropdown",
        className,
        disabled ? "bbr-dropdown--disabled" : "",
        compact ? "bbr-dropdown--compact" : "",
        isListVisible ? "is-active" : "",
        isNullOrEmpty(listMaxHeight) ? "bbr-dropdown--height-default" : "",
        isListVisible && isOpenUp ? "is-up" : "",
        "dropdown"
    ]);

    const labelComponentClassName = getStyleClassName(undefined, validationState);
    const selectedItemsCount = effectiveSelection.length;

    const dataAttributes = mapDataAttributes(data);

    const fieldAriaAttributes = getFieldAriaAttributes(id, { hint, validationState });

    const deselectable = isNotNullish(onClear);

    return (
        <>
            <div
                {...dataAttributes}

                title={title}
                ref={containerRef}
                data-dropdown-id={id}
                className={classNames}
            >
                {isNotNullish(chipConfig) ? (
                    <ChipsLabel
                        id={id}
                        onBlur={onBlur}
                        name={name ?? id}
                        onFocus={onFocus}
                        disabled={disabled}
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
                ) : (
                    <MultiselectLabel
                        id={id}
                        onBlur={onBlur}
                        name={name ?? id}
                        onFocus={onFocus}
                        disabled={disabled}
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
                {effectiveSelection.map((itemId) => (
                    <input
                        key={itemId}

                        type="hidden"
                        value={itemId}
                        name={name ?? id}
                        disabled={disabled}
                    />
                ))}
                <div ref={menuRef} className="dropdown-menu">
                    {/* Mounted while the list is open: the search is reset by every close */}
                    {isListVisible ? (
                        <DropdownContent
                            id={id}
                            items={options}
                            listRef={listRef}
                            required={required}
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
                    ) : null}
                </div>
            </div>

            <InternalHint hint={hint} id={getFieldHintId(id)} validationState={validationState} />
        </>
    );
});

export default MultiselectField;

/** Props of the items list with the search field */
type DropdownContentProps = Pick<
    MultiselectProps,
    "required" | "items" | "noDataText" | "listMaxHeight" | "noDataByQuery" | "checkboxConfig" | "searchable" | "searchPlaceholder"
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
    noDataText,
    id,
    listMaxHeight,
    noDataByQuery,
    items,
    selectedItems,
    listboxId,
    listRef,
    required,
    onKeyDown,
    onItemClick,
    onItemSelectChange,
    searchable = false,
    checkboxConfig,
    searchPlaceholder = "Search..."
}) => {
    const [search, setSearch] = useState("");

    const filteredItems = useMemo(() => {
        if (isNullOrEmpty(search)) {
            return items;
        }

        const query = search.toLocaleLowerCase();

        return items.filter(({ displayValue }) => displayValue.toLocaleLowerCase().includes(query));
    }, [items, search]);

    const selectedSet = useMemo(() => new Set(selectedItems), [selectedItems]);

    /** Index of the item that stays in the Tab order */
    const tabStopIndex = useMemo(
        () => getTabStopIndex(filteredItems.map((item) => ({ selected: selectedSet.has(item.id) }))),
        [filteredItems, selectedSet]
    );

    const searchElement = searchable ? (
        <div className="mx-2 my-1">
            <Search onSearch={setSearch} searchType="byTyping" size={ElementSize.Small} caption={searchPlaceholder} />
        </div>
    ) : null;

    return (
        <div className="dropdown-content" style={{ maxHeight: listMaxHeight }}>
            {items.length > 0 ? searchElement : null}
            {filteredItems.length === 0 ? (
                <span className="dropdown-item is-italic has-text-grey">{items.length === 0 ? noDataText : noDataByQuery}</span>
            ) : null}
            <ul
                ref={listRef}
                role="listbox"
                id={listboxId}
                onKeyDown={onKeyDown}
                aria-multiselectable="true"
                aria-required={required || undefined}
            >
                {filteredItems.map((item, index) => (
                    <MultiselectItem
                        key={item.id}

                        item={item}
                        rootId={id}
                        onItemClick={onItemClick}
                        onChange={onItemSelectChange}
                        checkboxConfig={checkboxConfig}
                        tabStop={index === tabStopIndex}
                        selected={selectedSet.has(item.id)}
                    />
                ))}
            </ul>
        </div>
    );
};
