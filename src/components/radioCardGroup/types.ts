import type { FocusEventHandler } from "react";

import type { BaseElementProps, ElementIcon, HintConfiguration, SizableElement, StylableElement, ValidationState } from "@bbr/types";

/** Single card in a {@link RadioCardGroupProps} */
export type RadioCardItem = {
    /** Card label. Also used as the card value when {@link RadioCardItem.value} is omitted */
    label: string;

    /**
     * Card value — the selection key compared against the group `value`
     * and reported via {@link RadioCardGroupProps.onChange}.
     * Falls back to {@link RadioCardItem.label} when omitted
     */
    value?: string;

    /** Additional description rendered under the label */
    description?: string;

    /** Card icon configuration */
    icon?: ElementIcon;

    /** Is card disabled */
    disabled?: boolean;
};

/** RadioCardGroup component props type */
export type RadioCardGroupProps = BaseElementProps &
    SizableElement &
    StylableElement & {
        /** Cards to display */
        items: RadioCardItem[];

        /**
         * Selected card value.
         * When provided, the component acts as a controlled component: the selection changes only when it changes,
         * the picks are reported via `onChange`.
         * Once controlled, the group stays controlled when this prop becomes `undefined` again
         */
        value?: string;

        /** Initially selected card value. Works only when `value` is not set */
        defaultValue?: string;

        /** `name` attribute for the radio inputs in the group. When omitted — the group `id` */
        name?: string;

        /**
         * Id of the group element. The ids of the radio inputs are built from it.
         * When omitted — generated
         */
        id?: string;

        /**
         * Label of the whole group: rendered above the cards
         * and used as the accessible name of the group
         */
        label?: string;

        /**
         * Accessible name of the group.
         * Works only without `label`: the visible label names the group when it is set
         */
        ariaLabel?: string;

        /** Marks the group as required: in a native form the browser blocks the submit until a card is selected */
        required?: boolean;

        /** Messages under the cards. Replaced by the validation messages when `validationState` has them */
        hint?: HintConfiguration;

        /**
         * Validation state of the group: its messages are shown under the cards instead of the hint.
         * The selected card takes the state color (red or green) instead of the `style` color;
         * an invalid state is also reported through `aria-invalid`
         */
        validationState?: ValidationState;

        /**
         * Number of columns in the cards grid.
         * @default 1
         */
        columns?: number;

        /** Called when the focus comes to any card. The event target is the `<input>` of that card */
        onFocus?: FocusEventHandler<HTMLElement>;

        /** Called when the focus leaves the group. Moving between the cards does not call it */
        onBlur?: FocusEventHandler<HTMLElement>;

        /**
         * Called with the value of the selected card.
         * Works in both modes; in the controlled one the parent sets `value` in it
         */
        onChange?: (value: string) => void;
    };

// TODO: the two radio groups speak differently: this one reports the value string through `onChange`, RadioGroup reports the selected `RadioItem` through `onValueChange`. A single API for both groups changes the signature of one of them and waits for the next major version
