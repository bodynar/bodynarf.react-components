import { BaseNotNullableInputElementProps, BlurableElement, ElementWithAddons, KeyboardElement, TextFieldElement } from "@bbr/types";

/** Multiline textual input component props type */
export type MultilineProps = Omit<BaseNotNullableInputElementProps<string>, "rounded">
    & BlurableElement
    & KeyboardElement
    & {
        /** Is input should be resizable */
        fixed?: boolean;

        /** Number of initial rows count */
        rows?: number;
    }
    & ElementWithAddons
    // `pattern` is left out: a `<textarea>` ignores it
    & Pick<TextFieldElement, "autoComplete" | "inputMode">
    & {
        /**
         * Current value of the field. Makes the component controlled: the
         * displayed text is driven by this prop and updates only when it
         * changes; edits are reported via `onValueChange`.
         *
         * When omitted — component works in uncontrolled mode
         * (`defaultValue` is read once on mount).
         */
        value?: string;
    };
