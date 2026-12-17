import { AriaAttributes, FocusEventHandler, forwardRef, KeyboardEvent, MouseEvent } from "react";

import { getClassName, isNullOrEmpty } from "@bodynarf/utils";

import { ElementSize } from "@bbr/types";
import { useMergeRefs } from "@bbr/hooks";
import Icon from "@bbr/components/icon";

/** Props type of `MultiselectLabel` */
export type MultiselectLabelProps = {
    /** Identifier of the trigger: the label and the hint refer to it */
    id: string;

    /** Identifier of the items listbox, referred to through `aria-controls` of the trigger */
    listboxId: string;

    /** Caption when no items selected */
    caption: string;

    /** Caption when some items were selected */
    selectionCaption: string;

    /** Amount of selected items */
    selectedItemsCount: number;

    /** Show the (×) icon that clears the selection */
    deselectable: boolean;

    /** Is items list visible */
    isListVisible: boolean;

    /** Is trigger disabled */
    disabled: boolean;

    /** Hint and validation messages of the field: `aria-describedby` and `aria-invalid` of the trigger */
    fieldAriaAttributes: Pick<AriaAttributes, "aria-describedby" | "aria-invalid">;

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

    /** Focus handler of the trigger */
    onFocus?: FocusEventHandler<HTMLElement>;

    /** Blur handler of the trigger */
    onBlur?: FocusEventHandler<HTMLElement>;
};

/** Class names of the trigger of every variant */
const getTriggerClassName = (className: string | undefined, ...extra: Array<string>): string =>
    getClassName([
        "button",
        "dropdown-trigger",
        "bbr-dropdown__label",
        isNullOrEmpty(className) ? "" : `${className}--md`,
        ...extra,
    ]);

/** Multiselect trigger: a button with the caption or the selection summary */
const MultiselectLabel = forwardRef<HTMLElement, MultiselectLabelProps>(function MultiselectLabel({
    id, listboxId, caption, selectionCaption, selectedItemsCount,
    deselectable, isListVisible, disabled, fieldAriaAttributes,
    name, required, autoFocus,
    onClick, onKeyDown, onFocus, onBlur,
    className,
}, ref) {
    const hasItems = selectedItemsCount > 0;

    // A callback ref fits the button here and the arrow button of the label with chips alike
    const mergedRef = useMergeRefs<HTMLElement>([ref]);

    const elClassName = getTriggerClassName(className, hasItems ? "" : "bbr-dropdown__label--default");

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
            {deselectable && hasItems
                ? (
                    <Icon
                        name="plus-lg"
                        size={ElementSize.Medium}
                    />
                )
                : null}
            <span className={hasItems ? (deselectable ? "px-2" : "pr-2") : "mr-2"}>
                {hasItems ? selectionCaption.format(selectedItemsCount) : caption}
            </span>
            <Icon
                name="arrow-down"
                size={ElementSize.Medium}
            />
        </button>
    );
});

export default MultiselectLabel;
