import type { FocusEventHandler } from "react";

import type {
    BaseElementProps,
    DisableableElement,
    ElementColor,
    HintConfiguration,
    SizableElement,
    StylableElement,
    ValidationState
} from "@bbr/types";

/** OtpInput component props */
export type OtpInputProps = BaseElementProps &
    SizableElement &
    DisableableElement &
    StylableElement & {
        /**
         * Current OTP string value (length <= `length`).
         * The cells show it from the first one, so a character typed or pasted into a cell with empty cells before it
         * goes to the first empty one.
         * When set, the component is controlled: the cells change only when it changes.
         *
         * When omitted or `undefined` — uncontrolled mode, the value is kept from `defaultValue`.
         * Once controlled, the component stays controlled when this prop becomes `undefined` again
         */
        value?: string;

        /** Initial OTP string value. Works only when `value` is not set */
        defaultValue?: string;

        /**
         * Name of the field: a hidden input with the full value under this name is rendered,
         * so the field can be submitted in a native form. Works only when set
         */
        name?: string;

        /**
         * Id of the component. The ids of the cells are built from it.
         * When omitted — generated
         */
        id?: string;

        /**
         * Label of the field: rendered above the cells, bound to the first cell
         * and used as the accessible name of the group
         */
        label?: string;

        /**
         * Accessible name of the group of cells.
         * Works only without `label`: the visible label names the group when it is set
         */
        ariaLabel?: string;

        /**
         * Marks the field as required: every cell gets the `required` attribute, so in a native form
         * the browser blocks the submit until all the cells are filled in
         */
        required?: boolean;

        /** Messages under the cells. Replaced by the validation messages when `validationState` has them */
        hint?: HintConfiguration;

        /**
         * Validation state of the field: its messages are shown under the cells instead of the hint.
         * The cells take the state color (red or green) instead of the `style` color;
         * an invalid state is also reported through `aria-invalid`
         */
        validationState?: ValidationState;

        /**
         * Number of character cells.
         * @default 6
         */
        length?: number;

        /**
         * Input type — "text" or "password".
         * @default "text"
         */
        type?: "text" | "password";

        /**
         * Restrict input to digits only.
         * @default true
         */
        numbersOnly?: boolean;

        /**
         * Auto-focus the first cell on mount.
         * @default false
         */
        autoFocus?: boolean;

        /**
         * Border colour applied to all cells.
         * @deprecated [Will be removed in v1.18] Since v1.16 — use `style` prop instead.
         * @default ElementColor.Default
         */
        color?: ElementColor;

        /** Called when the focus comes to any cell. The event target is the `<input>` of that cell */
        onFocus?: FocusEventHandler<HTMLElement>;

        /** Called when the focus leaves the field. Moving between the cells does not call it */
        onBlur?: FocusEventHandler<HTMLElement>;

        /** Called with the new full string on every change, in both modes */
        onChange?: (value: string) => void;

        /**
         * Accessible name of a cell: the cells show one character each,
         * so every one of them needs its own name for a screen reader
         * @default `(index, length) => \`Character ${index + 1} of ${length}\``
         */
        getCellLabel?: (index: number, length: number) => string;
    };
