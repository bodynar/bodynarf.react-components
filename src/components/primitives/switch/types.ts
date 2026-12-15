import { BaseNotNullableInputElementProps, LabelConfiguration, OutlinedElement, RoundedElement } from "@bbr/types";

/** Switch/Toggle component props type */
export type SwitchProps =
    & Omit<BaseNotNullableInputElementProps<boolean>,
        | "readonly"
        | "loading" | "placeholder"
        | "label"
    >
    & OutlinedElement
    & RoundedElement
    & {
        /** Label configuration */
        label?: Omit<LabelConfiguration, "horizontal"> & Partial<Pick<LabelConfiguration, "horizontal">>;

        /**
         * Current checked state. Makes the component controlled: the switch follows this prop
         * and changes only when it changes; toggles are reported via `onValueChange`.
         *
         * When omitted — component works in uncontrolled mode (`defaultValue` is read once on mount)
         */
        checked?: boolean;

        /** Display switch as thin variant */
        thin?: boolean;

        /**
         * Right-to-left mode.
         * Switch will be displayed on the right side of the label
         */
        rtl?: boolean;

        /**
         * Display component with label as form element.
         * Label will be placed at left
         */
        isFormLabel?: boolean;
    };
