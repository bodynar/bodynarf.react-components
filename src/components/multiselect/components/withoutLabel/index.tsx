import { FC, useCallback, useId, useState, MouseEvent, useRef } from "react";

import { getClassName, isNotNullish, isNullOrEmpty, isNullish } from "@bodynarf/utils";

import { ElementSize } from "@bbr/types";
import { getStyleClassName, mapDataAttributes, shouldOpenUpward } from "@bbr/utils";
import { useComponentOutsideClick } from "@bbr/hooks";
import Search from "@bbr/components/search";
import InternalHint from "@bbr/components/primitives/internal/hint";

import { MultiselectProps, MultiselectItem as MultiselectItemModel, MultiselectResultAsChipDisplayConfig } from "../../types";
import MultiselectItem from "../item";
import MultiselectLabel from "../label/component";
import ChipsLabel from "../label/components/chips";

/** Props type of `MultiselectWithoutLabel` */
type MultiselectWithoutLabelProps = MultiselectProps & {
    /** Manual component identifier */
    id?: string;
};

const MultiselectWithoutLabel: FC<MultiselectWithoutLabelProps> = ({
    items, onChange, onClear,
    value,
    hideOnOuterClick = true, listMaxHeight,
    placeholder = "",
    noDataText = "No items found", selectionCaption = "{0} items selected", noDataByQuery = "No items found by specified search",

    compact = false, disabled = false, searchable = true,

    validationState,

    className, title, data,
    hint,

    id: propsId, checkboxConfig,
    resultDisplayConfig = "default",
}) => {

    const [isListVisible, setListVisible] = useState<boolean>(false);
    const [selectedItems, setSelectedItems] = useState<Array<string>>(
        items
            .filter(({ selected }) => selected)
            .map(({ id }) => id)
        ??
        []
    );
    const [isOpenUp, setIsOpenUp] = useState<boolean>(false);
    const containerRef = useRef<HTMLDivElement>(null);

    const generatedId = useId();

    const onItemClick = useCallback(
        (item: MultiselectItemModel) => {
            const currentSelection = isNotNullish(value) ? value : selectedItems;
            const isItemSelected = currentSelection.includes(item.id);

            if (!isNotNullish(value)) {
                setSelectedItems(x =>
                    isItemSelected
                        ? x.filter(x => x !== item.id)
                        : [...x, item.id]
                );

                item.selected = !isItemSelected;
            }

            onChange(item, !isItemSelected);
        },
        [onChange, selectedItems, value]
    );

    const onItemSelectChange = useCallback(
        (item: MultiselectItemModel, selected: boolean) => {
            if (!isNotNullish(value)) {
                setSelectedItems(x =>
                    selected
                        ? [...x, item.id]
                        : x.filter(x => x !== item.id)
                );

                item.selected = selected;
            }

            onChange(item, selected);
        },
        [onChange, value]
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
                if (!isNotNullish(value)) {
                    setSelectedItems([]);
                }

                onClear?.();
            } else {
                // Check if we should open upward
                if (containerRef.current) {
                    const openUp = shouldOpenUpward(containerRef.current, items.length);
                    setIsOpenUp(openUp);
                }

                setListVisible(state => !state);
            }
        }, [onClear, setListVisible, disabled, items.length, value]);

    const onTagRemove = useCallback(
        (item: MultiselectItemModel) => {
            if (!isNotNullish(value)) {
                setSelectedItems(x => x.filter(x => x !== item.id));

                item.selected = false;
            }

            onChange(item, false);
        },
        [onChange, value]
    );

    useComponentOutsideClick(
        `[data-dropdown-id="${propsId ?? generatedId}"]`, isListVisible,
        () => setListVisible(false),
        hideOnOuterClick,
    );

    const isControlled = isNotNullish(value);
    const effectiveSelection = isControlled
        ? value
        : selectedItems;

    const id = propsId ?? generatedId;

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
                {isChipsMode
                    ? (
                        <ChipsLabel
                            caption={placeholder}
                            onClick={onLabelClick}
                            onRemove={onTagRemove}
                            chipConfig={chipConfig!}
                            deselectable={deselectable}
                            selectedItems={selectedItemModels}
                            className={labelComponentClassName}
                            selectionCaption={selectionCaption}
                            selectedItemsCount={selectedItemsCount}
                        />
                    )
                    : (
                        <MultiselectLabel
                            caption={placeholder}
                            onClick={onLabelClick}
                            deselectable={deselectable}
                            className={labelComponentClassName}
                            selectionCaption={selectionCaption}
                            selectedItemsCount={selectedItemsCount}
                        />
                    )
                }
                <div className="dropdown-menu">
                    <DropdownContent
                        id={id}
                        items={items}
                        searchable={searchable}
                        noDataText={noDataText}
                        onItemClick={onItemClick}
                        noDataByQuery={noDataByQuery}
                        listMaxHeight={listMaxHeight}
                        checkboxConfig={checkboxConfig}
                        selectedItems={effectiveSelection}
                        onItemSelectChange={onItemSelectChange}
                    />
                </div>
            </div>

            <InternalHint
                hint={hint}
                validationState={validationState}
            />
        </>
    );
};

export default MultiselectWithoutLabel;

type DropdownContentProps = Pick<MultiselectProps,
    | "items" | "noDataText" | "listMaxHeight"
    | "noDataByQuery" | "checkboxConfig" | "searchable"
    | "searchPlaceholder"
> & {
    /** Component root container identifier */
    id: string;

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
};

const DropdownContent: FC<DropdownContentProps> = ({
    noDataText, id, listMaxHeight, noDataByQuery,
    items, selectedItems,

    onItemClick, onItemSelectChange, searchable = true,
    checkboxConfig, searchPlaceholder = "Search..."
}) => {
    const [search, setSearch] = useState("");

    if (items.length === 0) {
        return (
            <span className="dropdown-content dropdown-item is-italic has-text-grey">
                {noDataText}
            </span>
        );
    }

    const filteredItems =
        isNullOrEmpty(search)
            ? items
            : items.filter(({ displayValue }) => displayValue.toLocaleLowerCase().includes(search.toLocaleLowerCase()));

    if (filteredItems.length === 0) {
        return (
            <div
                className="dropdown-content"
                style={{ maxHeight: listMaxHeight }}
            >
                <div className="mx-2 my-1">
                    <Search
                        onSearch={setSearch}
                        searchType="byTyping"
                        size={ElementSize.Small}
                        caption={searchPlaceholder}
                    />
                </div>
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
            {!!searchable &&
                <div className="mx-2 my-1">
                    <Search
                        onSearch={setSearch}
                        searchType="byTyping"
                        size={ElementSize.Small}
                        caption={searchPlaceholder}
                    />
                </div>
            }
            <ul>
                {filteredItems.map(item =>
                    <MultiselectItem
                        key={item.id}

                        item={item}
                        rootId={id}
                        onItemClick={onItemClick}
                        onChange={onItemSelectChange}
                        checkboxConfig={checkboxConfig}
                        selected={selectedItems.includes(item.id)}
                    />
                )}
            </ul>
        </div>
    );
};
