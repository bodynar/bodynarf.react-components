import type { FocusEventHandler } from "react";

import type { BaseElementProps } from "./baseElementProps";
import type { HintConfiguration } from "../hintConfiguration";
import type { ValidationState } from "../validation/state";
import type { DisableableElement } from "./disableableElement";
import type { LabeledElement } from "./labeledElement";
import type { RoundedElement } from "./roundedElement";
import type { SizableElement } from "./sizableElement";
import type { StylableElement } from "./stylableElement";

/** Base properties for input components */
export type BaseInputElementProps<TValue> = BaseElementProps &
    Partial<LabeledElement> &
    RoundedElement &
    DisableableElement &
    SizableElement &
    StylableElement & {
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

        /** Whether the field is read-only: its value stays selectable, but cannot be changed */
        readonly?: boolean;

        /** Displaying loading state of component as spinner in right end of component */
        loading?: boolean;

        /** Name of element. Required for form elements */
        name?: string;

        /** Current validation state */
        validationState?: ValidationState;

        /**
         * Field hint configuration.
         * Provides additional information to user to help fill the field
         *
         * Replaced by the validation messages when `validationState` has a status other than
         * `None` and a non-empty `messages`; in any other configuration the hint is shown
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
    /**
     * Value change handler. The field does not keep the value: to control it, store it outside
     * and pass it back through `value`
     */
    onValueChange?: (value?: TValue) => void;
};

/** Base properties for input components with not nullable value */
export type BaseNotNullableInputElementProps<TValue> = BaseInputElementProps<TValue> & {
    /**
     * Value change handler. The field does not keep the value: to control it, store it outside
     * and pass it back through `value`
     */
    onValueChange?: (value: TValue) => void;
};

/** Base type for component props type with defined label */
export type BaseInputWithLabel<TElement extends BaseInputElementProps<unknown>> = Omit<TElement, "label"> & LabeledElement;
