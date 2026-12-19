import type { FocusEventHandler } from "react";

import type { BaseElementProps, DisableableElement, HintConfiguration, SizableElement, StylableElement, ValidationState } from "@bbr/types";

/** Single radio item */
export interface RadioItem {
    /** Unique item identifier */
    id: string;

    /** Item value */
    value: string;

    /** Displaying text (label) */
    displayValue: string;

    /** Is item disabled */
    disabled?: boolean;

    /** Element title (tooltip) */
    title?: string;
}

/** RadioGroup component props type */
export type RadioGroupProps = BaseElementProps &
    SizableElement &
    StylableElement &
    DisableableElement & {
        /** Radio items to display */
        items: Array<RadioItem>;

        /**
         * Currently selected item id.
         * When set, the selection is controlled: the component changes only when this prop changes.
         * A group mounted with it stays controlled when it becomes `undefined`: nothing is selected then
         */
        value?: string;

        /**
         * Initially selected item id.
         * Works only when the group is not controlled (`value` is not set on the mount): read once, on mount
         */
        defaultValue?: string;

        /** Name attribute for all radio inputs in the group. When omitted — the group `id` */
        name?: string;

        /**
         * Id of the group element. The ids of the radio inputs are built from it.
         * When omitted — generated
         */
        id?: string;

        /**
         * Label of the whole group: rendered above the options
         * and used as the accessible name of the group
         */
        label?: string;

        /**
         * Accessible name of the group.
         * Works only without `label`: the visible label names the group when it is set
         */
        ariaLabel?: string;

        /** Marks the group as required: in a native form the browser blocks the submit until an option is selected */
        required?: boolean;

        /** Messages under the options. Replaced by the validation messages when `validationState` has them */
        hint?: HintConfiguration;

        /**
         * Validation state of the group: its messages are shown under the options instead of the hint.
         * The selected option takes the state color (red or green) instead of the `style` color;
         * an invalid state is also reported through `aria-invalid`
         */
        validationState?: ValidationState;

        /**
         * Display radio buttons in a row (horizontal).
         * @default false (vertical)
         */
        horizontal?: boolean;

        /**
         * Is full colored radio (filled background).
         * @default false
         */
        block?: boolean;

        /**
         * Display radio with circle style.
         * @default true
         */
        circle?: boolean;

        /**
         * Remove the radio border.
         * @default false
         */
        withoutBorder?: boolean;

        /**
         * Background of the radio. Without `style`: a light grey tint when unchecked, a light tint
         * of the primary color when checked. With `style`: the radio is filled with the `style` color
         * and the dot inside is of the opposite color
         * @default false
         */
        hasBackgroundColor?: boolean;

        /** Called when the focus comes to any option. The event target is the `<input>` of that option */
        onFocus?: FocusEventHandler<HTMLElement>;

        /** Called when the focus leaves the group. Moving between the options does not call it */
        onBlur?: FocusEventHandler<HTMLElement>;

        /**
         * Called with the selected item: its `id`, `value` and `displayValue`.
         * Works in both modes; in the controlled one the parent sets `value` in it
         */
        onValueChange?: (item: RadioItem) => void;
    };

// TODO: the two radio groups speak differently: this one reports the selected `RadioItem` through `onValueChange`, RadioCardGroup reports the value string through `onChange`. `RadioItem.value` is not read anywhere: the selection and the callback go by `id`. A single API for both groups changes the signature of one of them and waits for the next major version
