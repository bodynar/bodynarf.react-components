import type {
    BaseElementProps,
    ButtonStylableElement,
    DisableableElement,
    OutlinedElement,
    RoundedElement,
    SizableElement
} from "@bbr/types";
import type { ToggleButtonProps } from "@bbr/components/toggleButton";

/** A single button in a {@link ToggleButtonGroupProps} */
export type ToggleButtonGroupItem = Pick<ToggleButtonProps, "caption" | "icon" | "disabled" | "title"> & {
    /** Unique button value across all group items */
    value: string;
};

/** ToggleButtonGroup component props */
export type ToggleButtonGroupProps = BaseElementProps &
    SizableElement &
    ButtonStylableElement &
    OutlinedElement &
    RoundedElement &
    DisableableElement & {
        /** Buttons to render. Disabled ones are skipped by the keyboard navigation */
        items: ToggleButtonGroupItem[];

        /**
         * Selection mode.
         * `single` - only one button can be active at a time (radio behavior);
         * `multiple` - every button toggles independently (checkbox behavior)
         */
        mode: "single" | "multiple";

        /**
         * Can the selected button be deselected by a repeated click.
         * Works only in `single` mode: an empty string is passed to {@link ToggleButtonGroupProps.onChange},
         * like an empty array in the `multiple` mode
         * @default false
         */
        deselectable?: boolean;

        /**
         * Selected value (`single` mode) or values (`multiple` mode).
         * In `single` mode an empty string means that no button is selected.
         * When set, the component works in controlled mode.
         * Selection changes are reported via {@link ToggleButtonGroupProps.onChange}
         * only — updating `value` itself does not emit anything
         */
        value?: string | string[];

        /**
         * Selected value (`single` mode) or values (`multiple` mode) initially.
         * Applied only in uncontrolled mode
         */
        defaultValue?: string | string[];

        /**
         * Is group laid out vertically
         * @default false
         */
        vertical?: boolean;

        /**
         * Called when selection changes.
         * Receives a single value in `single` mode and a list of values in `multiple` mode;
         * an empty string in `single` mode when the selection is cleared with `deselectable`
         */
        onChange?: (value: string | string[]) => void;
    };
