import { useCallback, useId, useState, MouseEvent, FC, useMemo, useRef } from "react";

import { getClassName, isNotNullish, isNullOrEmpty, isNullish } from "@bodynarf/utils";

import { getElementColorClassName, getStyleClassName, mapDataAttributes, shouldOpenUpward } from "@bbr/utils";
import { useComponentOutsideClick } from "@bbr/hooks";
import InternalHint from "@bbr/internalComponent/hint";

import { DropdownProps } from "../..";
import DropdownItem from "../../components/item";
import DropdownLabel from "../../components/label";

/** Props type of `DropdownCompact` */
type DropdownCompactProps = DropdownProps & {
    /** Manual compact dropdown identifier */
    id?: string;
};

/** Dropdown component without label */
const DropdownCompact: FC<DropdownCompactProps> = ({
    items, value, onSelect,
    hideOnOuterClick = true, listMaxHeight,
    placeholder = "", noDataText = "No items found", noDataByQuery = "No items found by specified search",

    compact = false, disabled = false, deselectable = false, searchable = false,

    validationState, style,

    className, title, data,
    hint,

    id: propsId,
}) => {
    const [isListVisible, setListVisible] = useState<boolean>(false);
    const [searchValue, setSearchValue] = useState<string>("");
    const [isOpenUp, setIsOpenUp] = useState<boolean>(false);

    const generatedId = useId();
    const containerRef = useRef<HTMLDivElement>(null);

    const filteredItems = useMemo(
        () =>
            items.filter(({ displayValue }) =>
                displayValue.toLocaleLowerCase().includes(searchValue!.toLocaleLowerCase())),
        [items, searchValue]
    );

    // The search field shows the caption of a selected item, so a typed search must not outlive the open list
    const closeList = useCallback(
        (): void => {
            setListVisible(false);

            if (isNotNullish(value)) {
                setSearchValue("");
            }
        },
        [setListVisible, setSearchValue, value]
    );

    const onItemClick = useCallback(
        (event: React.MouseEvent<HTMLLIElement>) => {
            if (disabled) {
                return;
            }

            const dataValue = event.currentTarget.dataset["dropdownItemValue"];

            if (isNullish(dataValue)) {
                return;
            }

            const item = items.find(x => x.value === dataValue);

            if (isNullish(item)) {
                return;
            }

            if (value === item) {
                closeList();
                return;
            }

            onSelect(item);
            setSearchValue("");
            setListVisible(false);
        }, [setListVisible, closeList, value, items, onSelect, disabled]);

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
                onSelect(undefined);
                setSearchValue("");
            } else if (isListVisible) {
                closeList();
            } else {
                if (containerRef.current) {
                    const openUp = shouldOpenUpward(containerRef.current, items.length);
                    setIsOpenUp(openUp);
                }

                setListVisible(true);
            }
        }, [onSelect, setListVisible, closeList, disabled, items.length, isListVisible]);

    const onSearchChange = useCallback(
        (value: string) => {
            setSearchValue(value);

            if (isNullOrEmpty(value)) {
                onSelect(undefined);
            }
        },
        [setSearchValue, onSelect]
    );

    useComponentOutsideClick(
        `[data-dropdown-id="${propsId ?? generatedId}"]`, isListVisible,
        closeList,
        hideOnOuterClick,
    );

    const id = propsId ?? generatedId;

    const classNames: string = getClassName([
        "bbr-dropdown",
        className,
        disabled ? "bbr-dropdown--disabled" : "",
        compact ? "bbr-dropdown--compact" : "",
        isListVisible ? "is-active" : "",
        isNullOrEmpty(listMaxHeight) ? "bbr-dropdown--height-default" : "",
        isOpenUp ? "is-up" : "",
        getElementColorClassName(style),
        "dropdown",
    ]);

    const labelComponentClassName = getStyleClassName(undefined, validationState);

    const dataAttributes = mapDataAttributes(data);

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
                <DropdownLabel
                    selectedItem={value}
                    caption={placeholder}
                    onClick={onLabelClick}
                    searchable={searchable}
                    lastSearch={searchValue}
                    deselectable={deselectable}
                    isListVisible={isListVisible}
                    onSearchChange={onSearchChange}
                    className={labelComponentClassName}
                />
                <div className="dropdown-menu">
                    {filteredItems.length > 0
                        ? (
                            <ul
                                className="dropdown-content"
                                style={{ maxHeight: listMaxHeight }}
                            >
                                {filteredItems.map(item =>
                                    <DropdownItem
                                        key={item.id}

                                        item={item}
                                        onClick={onItemClick}
                                        selected={value?.value === item.value}
                                    />
                                )}
                            </ul>
                        )
                        : (
                            <span className="dropdown-content dropdown-item is-italic has-text-grey">
                                {isNullOrEmpty(searchValue) ? noDataText : noDataByQuery}
                            </span>
                        )
                    }
                </div>
            </div>

            <InternalHint
                hint={hint}
                validationState={validationState}
            />
        </>
    );
};

export default DropdownCompact;
