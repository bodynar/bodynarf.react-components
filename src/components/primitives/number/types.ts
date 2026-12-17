import { BaseNullableInputElementProps, BlurableElement, ElementWithAddons, KeyboardElement, TextFieldElement } from "@bbr/types";

/**
 * Number component props type
 */
export type NumberProps = BaseNullableInputElementProps<number>
    & BlurableElement
    & KeyboardElement
    & TextFieldElement
    & {
        /**
         * Current value of the field. Makes the component controlled: the shown number follows
         * this prop and changes only when it changes; edits are reported via `onValueChange`,
         * an empty field included (reported as `undefined`).
         *
         * When omitted or `undefined` — component works in uncontrolled mode
         * (`defaultValue` is read once on mount).
         * Once controlled, the field stays controlled when this prop becomes `undefined` again
         */
        value?: number;

        /**
         * Difference which will be used to change value after step button click.
         * See html input step documentation.
         * @default 1
        */
        step?: number;

        /**
         * Reset value to `defaultValue` (or `0` if not specified) on focus out when the field is empty.
         * Prevents the input from having no value.
         * @default false
         */
        resetToDefaultOnBlur?: boolean;
    }
    & ElementWithAddons;
