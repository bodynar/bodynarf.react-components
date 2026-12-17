import { AriaAttributes, FocusEventHandler, forwardRef, KeyboardEvent, MouseEvent, ReactNode } from "react";

import { getClassName, isNotNullish, isNullish, isNullOrEmpty } from "@bodynarf/utils";

import { ElementPosition, ElementSize } from "@bbr/types";
import { useMergeRefs } from "@bbr/hooks";
import Icon from "@bbr/components/icon";

import { SelectableItem } from "../../../..";
import DropdownLabelWithSearch from "../components/withSearch";

/** Props type of `DropdownLabel` */
export type DropdownLabelProps = {
    /** Identifier of the trigger: the label and the hint refer to it */
    id: string;

    /** Identifier of the items listbox, referred to through `aria-controls` of the trigger */
    listboxId: string;

    /** Caption when no items selected */
    caption: string;

    /** Can user deselect */
    deselectable: boolean;

    /** Is search through items enabled */
    searchable: boolean;

    /** Last user search */
    lastSearch: string;

    /** Is items list visible */
    isListVisible: boolean;

    /** Is trigger disabled */
    disabled: boolean;

    /** Hint and validation messages of the field: `aria-describedby` and `aria-invalid` of the trigger */
    fieldAriaAttributes: Pick<AriaAttributes, "aria-describedby" | "aria-invalid">;

    /** Selected item */
    selectedItem?: SelectableItem;

    /** Element classnames */
    className?: string;

    /** Name of the trigger element */
    name?: string;

    /** Marks the field as required */
    required?: boolean;

    /** Focus the trigger after the first render */
    autoFocus?: boolean;

    /** Click handler */
    onClick: (event: MouseEvent<HTMLElement>) => void;

    /** Key down handler of the trigger */
    onKeyDown: (event: KeyboardEvent<HTMLElement>) => void;

    /** Handler of search value change by user */
    onSearchChange: (value: string) => void;

    /** Focus handler of the trigger */
    onFocus?: FocusEventHandler<HTMLElement>;

    /** Blur handler of the trigger */
    onBlur?: FocusEventHandler<HTMLElement>;
};

/** Class names of the trigger of every variant */
const getTriggerClassName = (className: string | undefined, extra: string): string =>
    getClassName([
        "button",
        "dropdown-trigger",
        "bbr-dropdown__label",
        isNullOrEmpty(className) ? "" : `${className}--md`,
        extra,
    ]);

/** Dropdown trigger: a button with the caption or the selected item, or a search field when `searchable` */
const DropdownLabel = forwardRef<HTMLElement, DropdownLabelProps>(function DropdownLabel(props, ref) {
    const {
        id, listboxId, caption, selectedItem, className,
        searchable, isListVisible,
        name, required, disabled, autoFocus, fieldAriaAttributes,
        onFocus, onBlur, onClick, onKeyDown, deselectable,
    } = props;

    // A callback ref fits the button and the search field alike; a ref object of a wider element type fits neither
    const mergedRef = useMergeRefs<HTMLElement>([ref]);

    if (searchable) {
        return (
            <DropdownLabelWithSearch
                {...props}

                ref={mergedRef}
            />
        );
    }

    const elClassName = getTriggerClassName(className, isNotNullish(selectedItem) ? "" : "bbr-dropdown__label--default");

    const icon = selectedItem?.icon;

    const iconClassName = getClassName([
        icon?.className,
        icon?.position === ElementPosition.Right
            ? "bbr-icon--right"
            : "bbr-icon--left",
        "bbr-dropdown-item__icon",
    ]);

    let captionContent: ReactNode;

    if (isNullish(selectedItem)) {
        captionContent = (
            <span className="mr-2">
                {caption}
            </span>
        );
    } else if (isNullish(icon)) {
        captionContent = (
            <span
                title={selectedItem.title}
                className={deselectable ? "px-2" : "pr-2"}
            >
                {selectedItem.displayValue}
            </span>
        );
    } else if (icon.position === ElementPosition.Right) {
        captionContent = (
            <span
                title={selectedItem.title}
                className={deselectable ? "px-2" : "pr-2"}
            >
                {selectedItem.displayValue}
                <Icon
                    name={icon.name}
                    size={icon.size}
                    className={iconClassName}
                />
            </span>
        );
    } else {
        captionContent = (
            <span
                title={selectedItem.title}
                className={deselectable ? "mx-2" : "mr-2"}
            >
                <Icon
                    name={icon.name}
                    size={icon.size}
                    className={iconClassName}
                />
                {selectedItem.displayValue}
            </span>
        );
    }

    return (
        <button
            {...fieldAriaAttributes}

            id={id}
            name={name}
            type="button"
            ref={mergedRef}
            onBlur={onBlur}
            onClick={onClick}
            onFocus={onFocus}
            disabled={disabled}
            onKeyDown={onKeyDown}
            autoFocus={autoFocus}
            className={elClassName}
            aria-haspopup="listbox"
            aria-controls={listboxId}
            aria-expanded={isListVisible}
            aria-required={required || undefined}
        >
            {deselectable && isNotNullish(selectedItem)
                ? (
                    <Icon
                        name="plus-lg"
                        size={ElementSize.Medium}
                    />
                )
                : null}
            {captionContent}
            <Icon
                name="arrow-down"
                size={ElementSize.Medium}
            />
        </button>
    );
});

export default DropdownLabel;
