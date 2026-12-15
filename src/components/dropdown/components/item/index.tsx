import { FC } from "react";

import { getClassName, isNullish } from "@bodynarf/utils";

import { ElementPosition } from "@bbr/types";
import Icon from "@bbr/components/icon/component";

import { SelectableItem } from "../..";

/** Dropdown item props */
type DropdownItemProps = {
    /** Item to present in dropdown */
    item: SelectableItem;

    /** Is item selected */
    selected: boolean;

    /** Whether the item stays in the Tab order: the list keeps exactly one such item */
    tabStop: boolean;

    /** Handler of the item pick */
    onSelect: (item: SelectableItem) => void;
};

/** Single item in dropdown component: an option of the listbox */
const DropdownItem: FC<DropdownItemProps> = ({
    item, selected, tabStop, onSelect
}) => {
    const icon = item.icon;

    const className = getClassName([
        "bbr-dropdown-item",
        "dropdown-item",
        selected ? "is-active" : "",
        "is-flex is-align-items-center",
    ]);

    const iconClassName = getClassName([
        icon?.className,
        icon?.position === ElementPosition.Right
            ? "bbr-icon--right"
            : "bbr-icon--left",
        "bbr-dropdown-item__icon",
    ]);

    let content;

    if (isNullish(icon)) {
        content = item.displayValue;
    } else if (icon.position === ElementPosition.Right) {
        content = (
            <>
                {item.displayValue}
                <Icon
                    name={icon.name}
                    size={icon.size}
                    className={iconClassName}
                />
            </>
        );
    } else {
        content = (
            <>
                <Icon
                    name={icon.name}
                    size={icon.size}
                    className={iconClassName}
                />
                {item.displayValue}
            </>
        );
    }

    return (
        // eslint-disable-next-line jsx-a11y/click-events-have-key-events -- Enter and Space on the focused option are handled by the list
        <li
            role="option"
            title={item.title}
            className={className}
            aria-selected={selected}
            tabIndex={tabStop ? 0 : -1}
            onClick={() => onSelect(item)}
            data-dropdown-item-value={item.value}
        >
            {content}
        </li>
    );
};

export default DropdownItem;
