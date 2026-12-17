import { FC, MouseEventHandler, ReactNode, useCallback } from "react";

import { getClassName, isNotNullish, isNullish } from "@bodynarf/utils";

import { ElementPosition } from "@bbr/types";
import { useMergeRefs } from "@bbr/hooks";
import Icon from "@bbr/components/icon";
import Checkbox from "@bbr/components/primitives/checkbox";

import { MultiselectItem as MultiselectItemModel, MultiselectProps } from "../../";

/** Multiselect item props */
type MultiselectItemProps = Pick<MultiselectProps, "checkboxConfig"> & {
    /** Identifier of the component root */
    rootId: string;

    /** Item to present in multiselect */
    item: MultiselectItemModel;

    /** Is item selected */
    selected: boolean;

    /** Whether the item stays in the Tab order: the list keeps exactly one such item */
    tabStop: boolean;

    /**
     * Handler of item selection change event
     * @param item Current item
     * @param checked New checked state
     */
    onChange: (item: MultiselectItemModel, checked: boolean) => void;

    /**
     * Handler of item click event
     * @param item Current item
     */
    onItemClick: (item: MultiselectItemModel) => void;
};

/**
 * Single item in multiselect component: an option of the listbox and the focus target of the keyboard.
 * The checkbox shows the state of the option; it is left out of the Tab order so that the item is a single stop
 */
const MultiselectItem: FC<MultiselectItemProps> = ({
    item, selected, rootId, tabStop,
    onItemClick, onChange,
    checkboxConfig,
}) => {
    const onChecked = useCallback(
        (value?: boolean) => onChange(item, value ?? false),
        [item, onChange]
    );

    // The checkbox component does not take `tabIndex`: the attribute is set on its input directly
    const checkboxRef = useMergeRefs<HTMLInputElement>([], element => {
        if (isNotNullish(element)) {
            element.tabIndex = -1;
        }
    });

    // A click on the row toggles the item; a click on the checkbox or its label is handled by the checkbox itself
    const onClick = useCallback<MouseEventHandler<HTMLLIElement>>(
        (event) => {
            if (isNullish((event.target as HTMLElement).closest(".m-check-radio"))) {
                onItemClick(item);
            }
        },
        [item, onItemClick]
    );

    const icon = item.icon;

    const className = getClassName([
        "bbr-multiselect__item",
        "bbr-dropdown-item",
        isNotNullish(icon) ? "bbr-dropdown-item--with-icon" : "",
        isNotNullish(icon) ? "is-align-items-center" : "",
        "is-flex",
    ]);

    const iconElement = isNotNullish(icon)
        ? (
            <Icon
                name={icon.name}
                size={icon.size}
                className={icon.className}
            />
        )
        : null;

    let content: ReactNode;

    if (isNullish(icon)) {
        content = null;
    } else if (icon.position === ElementPosition.Right) {
        content = (
            <>
                {item.displayValue}
                {iconElement}
            </>
        );
    } else {
        content = (
            <>
                {iconElement}
                {item.displayValue}
            </>
        );
    }

    // The caption next to the icon is not the label of the checkbox: it gets a hidden one for assistive technology
    const checkboxClassName = isNullish(icon)
        ? checkboxConfig?.className
        : getClassName([checkboxConfig?.className, "mb-1", "mr-2"]);

    return (
        // eslint-disable-next-line jsx-a11y/click-events-have-key-events -- Enter and Space on the focused option are handled by the list
        <li
            role="option"
            onClick={onClick}
            title={item.title}
            className={className}
            aria-selected={selected}
            data-dropdown-id={rootId}
            tabIndex={tabStop ? 0 : -1}
            data-multiselect-item-id={item.id}
        >
            <Checkbox
                {...checkboxConfig}

                ref={checkboxRef}
                checked={selected}
                onValueChange={onChecked}
                className={checkboxClassName}
                label={isNullish(icon) ? { caption: item.displayValue } : { caption: item.displayValue, className: "is-sr-only" }}
            />
            {content}
        </li>
    );
};

export default MultiselectItem;
