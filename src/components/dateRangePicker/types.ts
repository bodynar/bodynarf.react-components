import { BaseElementProps, SizableElement, StylableElement } from "@bbr/types";

/** A date range — start and end dates */
export type DateRange = {
    /** Range start date (inclusive) */
    start: Date | undefined;

    /** Range end date (inclusive) */
    end: Date | undefined;
};

/** DateRangePicker component props */
export type DateRangePickerProps =
    & BaseElementProps
    & SizableElement
    & StylableElement
    & {
        /** Currently selected range */
        value?: DateRange;

        /** Minimum selectable date (inclusive) */
        minDate?: Date;

        /** Maximum selectable date (inclusive) */
        maxDate?: Date;

        /**
         * BCP 47 locale for month/weekday labels.
         * @default "en-US"
         */
        locale?: string;

        /** Optional overrides for all user-visible text strings */
        labelConfig?: DateRangePickerLabelConfig;

        /**
         * Render the calendar inside a Popover that opens on a click on the label.
         * When `false` the calendar is always visible below the label
         * @default true
         */
        asPopover?: boolean;

        /**
         * Called at every change of the range: after the first click with the start only
         * (`end` is `undefined`), after the second click with the complete range,
         * with both bounds `undefined` when the range is cleared
         */
        onChange?: (range: DateRange) => void;
    };

/** Configurable user-visible texts rendered by the date range picker */
export type DateRangePickerLabelConfig = {
    /**
     * Shown in the label bar when no start date has been selected yet.
     * @default "Select range"
     */
    placeholder?: string;

    /**
     * String rendered between the start and end date in the label bar.
     * @default " → "
     */
    separator?: string;

    /**
     * Appended to the start date while waiting for the end date to be picked.
     * @default "…"
     */
    pendingSuffix?: string;

    /**
     * Accessible label for the clear (×) button.
     * @default "Clear range"
     */
    clearAriaLabel?: string;
};
