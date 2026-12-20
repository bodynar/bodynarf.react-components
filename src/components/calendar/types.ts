import type { BaseElementProps, BlurableElement, DisableableElement, SizableElement, StylableElement } from "@bbr/types";
import type { ButtonProps } from "../button";

import type { FirstDayOfWeek } from "./utils";

export type { FirstDayOfWeek };

/** Possible display modes of the calendar panel */
export type CalendarView = "days" | "month-picker" | "year-picker";

/** Calendar panel component props */
export type CalendarProps = BaseElementProps &
    SizableElement &
    StylableElement &
    Pick<DisableableElement, "disabled"> &
    Pick<BlurableElement, "onBlur"> & {
        /**
         * Disables the whole calendar: its days, the month and year pickers, the navigation and the footer buttons
         * cannot be used, the shown month and the selection are kept
         * @default false
         */
        disabled?: boolean;

        /**
         * Name of a hidden input with the selected date in the `yyyy-MM-dd` format, empty without a selection:
         * the date goes with the form under this name. The input is rendered only when the prop is set
         */
        name?: string;

        /**
         * Blur handler of the calendar: called when the focus leaves an element inside it
         */
        onBlur?: BlurableElement["onBlur"];

        /** Currently selected date */
        value?: Date;

        /**
         * Day the week starts on in the day grid: `0` — Sunday, `1` — Monday.
         * The weekday labels follow it
         * @default 1
         */
        firstDayOfWeek?: FirstDayOfWeek;

        /**
         * Allows to select the already selected day again: a click on the day equal to `value` calls `onChange` with it.
         * The selected day also answers the hover then, with a slightly faded circle; without the prop it keeps
         * its color under the pointer, as a click on it changes nothing.
         * Works only when `value` is set — without a selected day every click already calls `onChange`
         * @default false
         */
        allowSameDaySelect?: boolean;

        /** Minimum selectable date (inclusive). Days before this date are rendered as disabled */
        minDate?: Date;

        /** Maximum selectable date (inclusive). Days after this date are rendered as disabled */
        maxDate?: Date;

        /** Configuration for the "Today" button in the calendar footer */
        todayButtonConfig?: CalendarFooterButtonConfig;

        /** Configuration for the "Clear" button in the calendar footer */
        clearButtonConfig?: Omit<CalendarFooterButtonConfig, "light">;

        /** Initial view mode when the panel mounts. Defaults to the day-grid view */
        initialView?: "month" | "year";

        /**
         * BCP 47 locale tag used to localise month names and weekday labels.
         * @example "en-US" | "ru-RU" | "de-DE"
         * @default "en-US"
         */
        locale?: string;

        /** Start bound of an active date range. When set, single-selection highlighting is suppressed */
        rangeStart?: Date;

        /** Confirmed end bound of the date range */
        rangeEnd?: Date;

        /** Tentative hover date shown as a preview range end while the user picks the second bound */
        hoverDate?: Date;

        /**
         * Accessible label for the "previous" navigation button.
         * @default "Previous"
         */
        prevLabel?: string;

        /**
         * Accessible label for the "next" navigation button.
         * @default "Next"
         */
        nextLabel?: string;

        /**
         * Accessible name of the listbox with the months, opened by the month caption of the header.
         * @default "Select month"
         */
        monthPickerLabel?: string;

        /**
         * Accessible name of the listbox with the years, opened by the year caption of the header.
         * @default "Select year"
         */
        yearPickerLabel?: string;

        /** Called when the pointer enters a day cell; called with undefined when the pointer leaves the grid */
        onDayHover?: (date: Date | undefined) => void;

        /** Called when the user selects a day or clears the selection */
        onChange?: (date?: Date) => void;
    };

/** Configuration for footer buttons in the calendar panel */
export type CalendarFooterButtonConfig = Omit<ButtonProps, "onClick" | "static" | "size" | "disabled" | "style">;
