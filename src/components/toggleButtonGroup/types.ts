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

/** Props that work in both selection modes */
type ToggleButtonGroupBaseProps = BaseElementProps &
    SizableElement &
    ButtonStylableElement &
    OutlinedElement &
    RoundedElement &
    DisableableElement & {
        /** Buttons to render. Disabled ones are skipped by the keyboard navigation */
        items: ToggleButtonGroupItem[];

        /**
         * Can the selected button be deselected by a repeated click.
         * Works only in `single` mode: an empty string is passed to `onChange`,
         * like an empty array in the `multiple` mode
         * @default false
         */
        deselectable?: boolean;

        /**
         * Is group laid out vertically
         * @default false
         */
        vertical?: boolean;

        /**
         * Accessible name of the group: what its buttons choose together, e.g. `Text alignment`.
         * Without it the group is unnamed
         */
        ariaLabel?: string;
    };

/** Props of the group where one button is selected at a time */
export type ToggleButtonGroupSingleProps = ToggleButtonGroupBaseProps & {
    /**
     * Selection mode. `single` - only one button can be active at a time (radio behavior)
     */
    mode: "single";

    /**
     * Selected value.
     * An empty string means that no button is selected.
     * When set, the component works in controlled mode.
     * Selection changes are reported via `onChange` only — updating `value` itself does not emit anything
     */
    value?: string;

    /**
     * Selected value initially.
     * Applied only in uncontrolled mode
     */
    defaultValue?: string;

    /**
     * Called when selection changes.
     * An empty string when the selection is cleared with `deselectable`
     */
    onChange?: (value: string) => void;
};

/** Props of the group where every button toggles independently */
export type ToggleButtonGroupMultipleProps = ToggleButtonGroupBaseProps & {
    /**
     * Selection mode. `multiple` - every button toggles independently (checkbox behavior)
     */
    mode: "multiple";

    /**
     * Selected values.
     * An empty array means that no button is selected.
     * When set, the component works in controlled mode.
     * Selection changes are reported via `onChange` only — updating `value` itself does not emit anything
     */
    value?: string[];

    /**
     * Selected values initially.
     * Applied only in uncontrolled mode
     */
    defaultValue?: string[];

    /**
     * Called when selection changes.
     * Receives the list of the selected values
     */
    onChange?: (value: string[]) => void;
};

/**
 * Props of the group whose mode is chosen at runtime and keeps no selection of its own:
 * `value`, `defaultValue` and `onChange` are not allowed here, their types depend on the mode
 */
export type ToggleButtonGroupAnyModeProps = ToggleButtonGroupBaseProps & {
    mode: "single" | "multiple";

    value?: never;

    defaultValue?: never;

    onChange?: never;
};

/**
 * ToggleButtonGroup component props.
 * The props of the selection (`value`, `defaultValue`, `onChange`) follow `mode`
 */
export type ToggleButtonGroupProps = ToggleButtonGroupSingleProps | ToggleButtonGroupMultipleProps | ToggleButtonGroupAnyModeProps;
