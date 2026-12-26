import { type KeyboardEvent, type MouseEvent, forwardRef, useCallback, useEffect, useMemo, useState } from "react";

import { getClassName, isNotNullish, isNullish, isNullOrEmpty } from "@bodynarf/utils";

import {
    getFieldAriaAttributes,
    getFieldHintId,
    getElementColorClassName,
    getStyleClassName,
    mapDataAttributes,
    shouldOpenUpward
} from "@bbr/utils";
import {
    getTabStopIndex,
    moveFocusByTabFrom,
    useComponentOutsideClick,
    useElementRef,
    useIsomorphicLayoutEffect,
    useKeyboardNavigation,
    useMergeRefs
} from "@bbr/hooks";
import { dropdownSelector } from "@bbr/internalComponent/dropdownSelector";
import InternalHint from "@bbr/internalComponent/hint";

import type { DropdownProps, SelectableItem } from "../../types";
import DropdownItem from "../../components/item";
import DropdownLabel from "../../components/label";

/** Props of the dropdown field: everything of {@link DropdownProps} but the label, which the wrapper renders */
export type DropdownFieldProps = Omit<DropdownProps, "label"> & {
    /** Identifier of the trigger: the label and the hint refer to it */
    id: string;
};

/** Selector of the item elements inside the list */
const itemListSelector = ".bbr-dropdown-item";

/** Item the focus lands on when the list is opened from the keyboard */
type PendingFocus = "selected" | "last";

/** Dropdown component: a trigger and the list of items */
const DropdownField = forwardRef<HTMLElement, DropdownFieldProps>(function DropdownField(props, ref) {
    const {
        id,
        name,
        required,
        autoFocus,
        onFocus,
        onBlur,
        items,
        onSelect,
        defaultValue,
        hideOnOuterClick = true,
        listMaxHeight,
        placeholder = "",
        noDataText = "No items found",
        noDataByQuery = "No items found by specified search",

        compact = false,
        disabled = false,
        deselectable = false,
        searchable = false,

        validationState,
        style,

        className,
        title,
        data,
        hint
    } = props;

    // The prop is passed, even as `undefined`: the parent keeps the selection
    const isControlled = "value" in props;

    const [innerValue, setInnerValue] = useState<SelectableItem | undefined>(defaultValue);
    const [isListVisible, setListVisible] = useState<boolean>(false);
    const [searchValue, setSearchValue] = useState<string>("");
    const [isOpenUp, setIsOpenUp] = useState<boolean>(false);
    const [pendingFocus, setPendingFocus] = useState<PendingFocus | null>(null);

    const selected: SelectableItem | undefined = useMemo(
        () => (isControlled ? props.value : innerValue),
        [isControlled, props.value, innerValue]
    );

    const containerRef = useElementRef<HTMLDivElement>();
    const triggerRef = useElementRef<HTMLElement>();
    const listRef = useElementRef<HTMLUListElement>();
    const menuRef = useElementRef<HTMLDivElement>();
    const mergedTriggerRef = useMergeRefs<HTMLElement>([ref, triggerRef]);

    const filteredItems = useMemo(() => {
        const query = searchValue.toLocaleLowerCase();

        return query === "" ? items : items.filter(({ displayValue }) => displayValue.toLocaleLowerCase().includes(query));
    }, [items, searchValue]);

    const isSelected = useCallback((item: SelectableItem): boolean => selected?.value === item.value, [selected]);

    /** Index of the item that stays in the Tab order while the list is open */
    const tabStopIndex = useMemo(
        () => getTabStopIndex(filteredItems.map((item) => ({ selected: isSelected(item) }))),
        [filteredItems, isSelected]
    );

    const selectItem = useCallback(
        (item: SelectableItem | undefined): void => {
            if (!isControlled) {
                setInnerValue(item);
            }

            onSelect?.(item);
        },
        [isControlled, onSelect]
    );

    const closeList = useCallback((): void => {
        setListVisible(false);

        // Restore a selected caption. Without a selection the visible query is the form value.
        if (isNotNullish(selected)) {
            setSearchValue("");
        }
    }, [selected]);

    const openList = useCallback((): void => setListVisible(true), []);

    const onSearchChange = useCallback(
        (value: string): void => {
            openList();
            setSearchValue(value);

            if (isNullOrEmpty(value)) {
                selectItem(undefined);
            }
        },
        [selectItem, openList]
    );

    const onItemClick = useCallback(
        (item: SelectableItem): void => {
            if (disabled) {
                return;
            }

            if (!isSelected(item)) {
                selectItem(item);
            }

            setSearchValue("");

            closeList();

            // The list with the picked item gets hidden: the focus would be lost to the page
            triggerRef.current?.focus();
        },
        [disabled, isSelected, selectItem, closeList, triggerRef]
    );

    // Opening and closing the menu alone should not rebuild every option.
    const options = useMemo(
        () =>
            filteredItems.map((item, index) => (
                <DropdownItem
                    key={item.id}

                    item={item}
                    onSelect={onItemClick}
                    selected={isSelected(item)}
                    tabStop={index === tabStopIndex}
                />
            )),
        [filteredItems, onItemClick, isSelected, tabStopIndex]
    );

    const onTriggerClick = useCallback(
        (event: MouseEvent<HTMLElement>): void => {
            if (disabled) {
                return;
            }

            if (event.target instanceof Element && event.currentTarget.contains(event.target.closest('[data-dropdown-action="clear"]'))) {
                selectItem(undefined);
                setSearchValue("");
            } else if (isListVisible) {
                closeList();
            } else {
                openList();
            }
        },
        [selectItem, disabled, isListVisible, closeList, openList]
    );

    const onTriggerKeyDown = useCallback(
        (event: KeyboardEvent<HTMLElement>): void => {
            if (disabled) {
                return;
            }

            const firstMatch = filteredItems[0];
            if (searchable && event.key === "Enter" && isListVisible && isNotNullish(firstMatch)) {
                // The list is open and the focus is in the search field: Enter takes the first match
                event.preventDefault();

                onItemClick(firstMatch);
            } else if (event.key === "ArrowDown" || event.key === "ArrowUp" || (searchable && event.key === "Enter")) {
                event.preventDefault();

                if (!isListVisible) {
                    openList();
                }

                setPendingFocus(event.key === "ArrowUp" ? "last" : "selected");
            } else if (event.key === "Escape" && isListVisible) {
                event.preventDefault();

                closeList();
            } else if ((event.key === "Delete" || event.key === "Backspace") && deselectable && !searchable && isNotNullish(selected)) {
                event.preventDefault();

                selectItem(undefined);
            }
        },
        [disabled, searchable, isListVisible, openList, closeList, deselectable, selected, selectItem, filteredItems, onItemClick]
    );

    const { handleKeyDown: handleListNavigation } = useKeyboardNavigation({
        containerRef: listRef,
        itemSelector: itemListSelector,
        orientation: "vertical"
    });

    const onListKeyDown = useCallback(
        (event: KeyboardEvent<HTMLUListElement>): void => {
            handleListNavigation(event);

            if (event.defaultPrevented) {
                return;
            }

            if (event.key === "Enter" || event.key === " ") {
                const element = (event.target as HTMLElement).closest<HTMLElement>(itemListSelector);

                if (isNullish(element)) {
                    return;
                }

                event.preventDefault();

                const item = filteredItems.find(({ value }) => value === element.dataset["dropdownItemValue"]);

                if (isNotNullish(item)) {
                    onItemClick(item);
                }
            } else if (event.key === "Escape") {
                event.preventDefault();

                closeList();
                triggerRef.current?.focus();
            } else if (event.key === "Tab") {
                moveFocusByTabFrom(triggerRef.current, event, menuRef.current);
                closeList();
            } else if (
                searchable &&
                !event.nativeEvent.isComposing &&
                !event.ctrlKey &&
                !event.altKey &&
                !event.metaKey &&
                event.key.length === 1
            ) {
                // Arrow navigation moves focus to an option. Resume the query on the first printable key.
                event.preventDefault();
                triggerRef.current?.focus();
                onSearchChange(searchValue + event.key);
            }
        },
        [handleListNavigation, filteredItems, onItemClick, closeList, triggerRef, menuRef, searchable, searchValue, onSearchChange]
    );

    // The list is measured as soon as it is shown, before the frame is painted: its real height
    // decides whether it opens upward
    useIsomorphicLayoutEffect(() => {
        if (isListVisible && !isNullish(containerRef.current)) {
            setIsOpenUp(shouldOpenUpward(containerRef.current, menuRef.current));
        }
    }, [isListVisible, containerRef, menuRef, filteredItems, listMaxHeight]);

    // Runs after the commit that shows the list: a hidden item cannot be focused
    useEffect(() => {
        if (!isListVisible || isNullish(pendingFocus)) {
            return;
        }

        const elements = listRef.current === null ? [] : Array.from(listRef.current.querySelectorAll<HTMLElement>(itemListSelector));

        const target =
            pendingFocus === "selected"
                ? (elements.find((element) => element.getAttribute("aria-selected") === "true") ?? elements[0])
                : elements[elements.length - 1];

        target?.focus();
        setPendingFocus(null);
    }, [isListVisible, pendingFocus, listRef]);

    useComponentOutsideClick({
        selector: dropdownSelector(id),
        enabled: isListVisible,
        onOutsideClick: closeList,
        listening: hideOnOuterClick
    });

    const listboxId = `${id}-listbox`;

    if (disabled && isListVisible) {
        setListVisible(false);
        setPendingFocus(null);
        setSearchValue("");
    }

    const classNames: string = getClassName([
        "bbr-dropdown",
        className,
        disabled ? "bbr-dropdown--disabled" : "",
        compact ? "bbr-dropdown--compact" : "",
        isListVisible ? "is-active" : "",
        isNullOrEmpty(listMaxHeight) ? "bbr-dropdown--height-default" : "",
        isListVisible && isOpenUp ? "is-up" : "",
        getElementColorClassName(style),
        "dropdown"
    ]);

    const labelComponentClassName = getStyleClassName(undefined, validationState);

    const dataAttributes = mapDataAttributes(data);

    const fieldAriaAttributes = getFieldAriaAttributes(id, { hint, validationState });

    return (
        <>
            <div
                {...dataAttributes}

                title={title}
                ref={containerRef}
                data-dropdown-id={id}
                className={classNames}
            >
                {searchable ? null : (
                    /* The trigger is a button: it submits nothing, the value goes with this field */
                    <input type="hidden" disabled={disabled} name={name ?? id} value={selected?.value ?? ""} />
                )}
                <DropdownLabel
                    id={id}
                    onBlur={onBlur}
                    name={name ?? id}
                    onFocus={onFocus}
                    disabled={disabled}
                    required={required}
                    autoFocus={autoFocus}
                    listboxId={listboxId}
                    caption={placeholder}
                    ref={mergedTriggerRef}
                    searchable={searchable}
                    selectedItem={selected}
                    onClick={onTriggerClick}
                    lastSearch={searchValue}
                    deselectable={deselectable}
                    onKeyDown={onTriggerKeyDown}
                    isListVisible={isListVisible}
                    onSearchChange={onSearchChange}
                    className={labelComponentClassName}
                    fieldAriaAttributes={fieldAriaAttributes}
                />
                <div ref={menuRef} hidden={!isListVisible} className="dropdown-menu">
                    {filteredItems.length > 0 ? (
                        <ul
                            ref={listRef}
                            role="listbox"
                            id={listboxId}
                            onKeyDown={onListKeyDown}
                            className="dropdown-content"
                            style={{ maxHeight: listMaxHeight }}
                            aria-required={required || undefined}
                        >
                            {options}
                        </ul>
                    ) : (
                        <span className="dropdown-content dropdown-item is-italic has-text-grey">
                            {isNullOrEmpty(searchValue) ? noDataText : noDataByQuery}
                        </span>
                    )}
                </div>
            </div>

            <InternalHint hint={hint} id={getFieldHintId(id)} validationState={validationState} />
        </>
    );
});

export default DropdownField;
