import type { BaseNullableInputElementProps, BlurableElement, ElementWithAddons, KeyboardElement, TextFieldElement } from "@bbr/types";

/** Time value representation */
export interface TimeValue {
    /** Hours (0-23) */
    hours: number;

    /** Minutes (0-59) */
    minutes: number;

    /** Seconds (0-59), optional */
    seconds?: number;
}

/** TimePicker component props type */
export type TimePickerProps = BaseNullableInputElementProps<TimeValue> &
    BlurableElement &
    KeyboardElement &
    TextFieldElement & {
        /**
         * Control variant.
         * - `input` — single masked text input with keyboard segment stepping.
         * - `picker` — read-only display that opens a popover with scrollable time columns
         *   (Enter, Space or ArrowDown opens it from the keyboard; the arrows move through the cells;
         *   Escape and Tab close it and bring the focus back to the field)
         * @default "input"
         */
        variant?: "input" | "picker";

        /**
         * Show seconds segment in the mask ("HH:mm:ss").
         * @default false
         */
        showSeconds?: boolean;

        /**
         * Kept for backward compatibility.
         * The masked input ignores it — arrow keys always step segments by 1.
         * @default 1
         */
        step?: number;

        /**
         * Minimum allowed time value (format: "HH:MM" or "HH:MM:SS").
         * With seconds hidden, a partial minute rounds up to the next whole minute.
         * Typed and stepped values outside the bounds are rejected;
         * in the `picker` variant such cells are disabled
         */
        min?: string;

        /**
         * Maximum allowed time value (format: "HH:MM" or "HH:MM:SS").
         * With seconds hidden, a partial minute rounds down. An empty interval disables all picker cells.
         * Typed and stepped values outside the bounds are rejected;
         * in the `picker` variant such cells are disabled
         */
        max?: string;
    } & {
        /**
         * Value of the field kept by the parent. Once provided, the field stays controlled:
         * the shown time follows it and changes only when it does; edits are reported through `onValueChange`.
         * Without it the time is kept inside the field from `defaultValue`
         */
        value?: TimeValue;

        /**
         * Use a 12-hour mask ("hh:mm[:ss]") with an in-control AM/PM toggle
         * instead of the 24-hour mask. Values are still exchanged as 24h TimeValue.
         */
        use12Hours?: boolean;

        /**
         * Show a clear (×) button that resets the value to `undefined`.
         * Hidden while the field is `readonly`, `disabled` or `loading`
         */
        clearable?: boolean;

        /** Title and accessible name of the clear button. @default "Clear" */
        clearTitle?: string;

        /**
         * Title and accessible name of the AM/PM toggle button.
         * Works only with `use12Hours` in the `input` variant: the `picker` variant has an AM/PM column instead
         * @default "Toggle AM/PM"
         */
        periodToggleLabel?: string;

        /**
         * Accessible names of the picker columns: `hours`, `minutes`, `seconds` and `period`.
         * A column without a name keeps its default: `Hours`, `Minutes`, `Seconds`, `AM or PM`.
         * Works only with `variant="picker"`
         */
        columnLabels?: Partial<Record<"hours" | "minutes" | "seconds" | "period", string>>;
    } & ElementWithAddons;
