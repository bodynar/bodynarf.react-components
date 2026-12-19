import type { BaseNotNullableInputElementProps, LabelConfiguration, OutlinedElement, RoundedElement } from "@bbr/types";

/** Switch/Toggle component props type */
export type SwitchProps = Omit<BaseNotNullableInputElementProps<boolean>, "readonly" | "loading" | "placeholder" | "label"> &
    OutlinedElement &
    RoundedElement & {
        /**
         * Label configuration.
         *
         * Without `isFormLabel` the label stands right after the switch and takes `caption`, `title` and `data`;
         * `horizontal`, `className`, `horizontalContainerClassName` and `horizontalFieldContainerClassName`
         * work with `isFormLabel` only
         */
        label?: LabelConfiguration;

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
