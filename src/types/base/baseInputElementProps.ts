import { FocusEventHandler } from "react";

import { BaseElementProps, ElementColor, ElementSize, HintConfiguration, ValidationState } from "@bbr/types";
import { LabeledElement } from "./labeledElement";

/** Base properties for input components */
export type BaseInputElementProps<TValue> =
    & BaseElementProps
    & Partial<LabeledElement>
    & {
        /**
         * Unique identifier of the field element: ties the label, the hint and the validation
         * message to it.
         * Stable between renders when omitted: a generated one is used
         */
        id?: string;

        /**
         * Marks the field as required: the browser blocks the form submit until the field is filled in.
         * Does so only when the control is a native input: a component with a button as its control
         * (the non-`searchable` Dropdown) reports the requirement to assistive technologies alone
         */
        required?: boolean;

        /** Default value of input component*/
        defaultValue?: TValue;

        /** Input element placeholder */
        placeholder?: string;

        /** Is component borders are rounded */
        rounded?: boolean;

        /** Should be component disabled. Selecting is not allowed */
        disabled?: boolean;

        /** Should be component int read only mode. Selecting is allowed */
        readonly?: boolean;

        /** Component size */
        size?: ElementSize;

        /** Displaying loading state of component as spinner in right end of component */
        loading?: boolean;

        /** Style. Colors the border */
        style?: ElementColor;

        /** Name of element. Required for form elements */
        name?: string;

        /** Current validation state */
        validationState?: ValidationState;

        /**
         * Field hint configuration.
         * Provides additional information to user to help fill the field
         *
         * (!) Hint will be overridden by the validation state, if specified
         */
        hint?: HintConfiguration;

        /**
         * Focus on component after render.
         *
         * !NOTE! Only 1 element on page can have autofocus flag
         */
        autoFocus?: boolean;

        /** Focus handler of the field element */
        onFocus?: FocusEventHandler<HTMLElement>;
    };

/** Base properties for input components with nullable value */
export type BaseNullableInputElementProps<TValue> = BaseInputElementProps<TValue> & {
    /** Value change handler. Changed value must be stored outside of component */
    onValueChange?: (value?: TValue) => void;
};

/** Base properties for input components with not nullable value */
export type BaseNotNullableInputElementProps<TValue> = BaseInputElementProps<TValue> & {
    /** Value change handler. Changed value must be stored outside of component */
    onValueChange?: (value: TValue) => void;
};

/** Base type for component props type with defined label */
export type BaseInputWithLabel<TElement extends BaseInputElementProps<unknown>> =
    & Omit<TElement, "label">
    & LabeledElement;
