import { AriaAttributes } from "react";

import { isNullish, isNotNullish } from "@bodynarf/utils";

import { BaseInputElementProps, ElementColor, ValidationState, ValidationStatus } from "@bbr/types";

/**
 * Get className component prop based on current validation state and style
 *
 * (!) Validation className has priority
 * @param style Element style
 * @param validationState Current validation state
 * @returns Style className
 */
export const getStyleClassName = (
    style?: ElementColor,
    validationState?: ValidationState
): string => {
    if (isNullish(validationState) || validationState.status === ValidationStatus.None) {
        return isNullish(style)
            ? ""
            : `is-${style}`;
    }

    return validationState.status === ValidationStatus.Invalid
        ? "is-danger"
        : "is-success";
};

/** Identifier of the element with the hint and the validation messages of the field */
export const getFieldHintId = (fieldId: string): string => `${fieldId}-hint`;

/** Whether the validation state carries messages to show to the user */
export const hasValidationMessages = (validationState?: ValidationState): boolean =>
    isNotNullish(validationState)
    && validationState.status !== ValidationStatus.None
    && (validationState.messages ?? []).length > 0;

/** Hint and validation state of a field: they decide which messages are shown next to it */
export type FieldMessages = Pick<BaseInputElementProps<unknown>, "hint" | "validationState">;

/**
 * Attributes that tell assistive technology where the messages of the field are and whether
 * its value is invalid.
 * The messages are read out through `aria-describedby`, as long as there is something to show:
 * the element of the hint receives `id` from `getFieldHintId`
 *
 * @param fieldId - Identifier of the field element
 * @param messages - Hint and validation state of the field
 * @returns Attributes to spread over the field element
 */
export const getFieldAriaAttributes = (
    fieldId: string,
    { hint, validationState }: FieldMessages
): Pick<AriaAttributes, "aria-describedby" | "aria-invalid"> => ({
    "aria-describedby": !isNullish(hint) || hasValidationMessages(validationState)
        ? getFieldHintId(fieldId)
        : undefined,

    "aria-invalid": validationState?.status === ValidationStatus.Invalid || undefined,
});
