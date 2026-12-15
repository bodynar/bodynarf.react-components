import { BaseNotNullableInputElementProps, BlurableElement, ElementWithAddons, KeyboardElement, TextFieldElement } from "@bbr/types";

/** Password component props type */
export type PasswordProps = Omit<
    & BaseNotNullableInputElementProps<string>,
    | "readonly"
>
    & BlurableElement
    & KeyboardElement
    & TextFieldElement
    & {
        /**
         * Is clickable icon "Show password" visible.
         * Will show password on click
         */
        canShowPassword?: boolean;

        /**
         * Title of the "Show password" button; also its accessible name
         * @default "Show password"
         */
        showPasswordIconTitle?: string;

        /**
         * Current value of the field. Makes the component controlled: the
         * displayed text is driven by this prop and updates only when it
         * changes; edits are reported via `onValueChange`.
         *
         * When omitted — component works in uncontrolled mode
         * (`defaultValue` is read once on mount).
         */
        value?: string;
    }
    & ElementWithAddons;
