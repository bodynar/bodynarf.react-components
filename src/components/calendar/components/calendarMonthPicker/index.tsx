import { type FC, useMemo } from "react";

import { getMonthNames } from "@bodynarf/utils";

import type { ElementRef } from "@bbr/hooks";

import CalendarPickerGrid from "../pickerGrid";
import type { CalendarPickerOption } from "../pickerGrid";

/** Number of columns of the month grid */
const columns = 3;

/** Props for the CalendarMonthPicker subcomponent */
export type CalendarMonthPickerProps = {
    /** Identifier of the listbox, referred to through `aria-controls` of the month caption */
    id: string;

    /** Accessible name of the listbox */
    ariaLabel: string;

    /** Ref of the listbox */
    containerRef: ElementRef<HTMLDivElement>;

    /** Whether the whole calendar is disabled */
    disabled?: boolean;

    /** The current day: the month of its year is marked as the current one */
    today: Date;

    /** The year whose months are rendered */
    displayDate: Date;

    /** BCP 47 locale tag forwarded to month-name formatting */
    locale: string;

    /** The currently selected date, used to highlight the matching month cell */
    selectedDate?: Date;

    /** Minimum selectable date (inclusive). Months entirely before this are disabled */
    minDate?: Date;

    /** Maximum selectable date (inclusive). Months entirely after this are disabled */
    maxDate?: Date;

    /** Called when the user picks a month */
    onMonthSelect: (month: number) => void;

    /** Called when Escape is pressed inside the listbox */
    onEscape: () => void;
};

/** 3×4 grid of abbreviated month names for month selection */
const CalendarMonthPicker: FC<CalendarMonthPickerProps> = ({
    id,
    ariaLabel,
    containerRef,
    disabled,
    today,
    displayDate,
    selectedDate,
    minDate,
    maxDate,
    locale,
    onMonthSelect,
    onEscape
}) => {
    const currentYear = displayDate.getFullYear();
    const selectedMonth = selectedDate?.getMonth();
    const isSelectedYear = selectedDate?.getFullYear() === currentYear;

    const options = useMemo<Array<CalendarPickerOption>>(() => {
        return getMonthNames(locale, "short").map((caption, index) => {
            const firstOfMonth = new Date(currentYear, index, 1);
            const lastOfMonth = new Date(currentYear, index + 1, 0);

            const isDisabled =
                (minDate !== undefined && lastOfMonth < new Date(minDate.getFullYear(), minDate.getMonth(), 1)) ||
                (maxDate !== undefined && firstOfMonth > new Date(maxDate.getFullYear(), maxDate.getMonth(), 1));

            return {
                key: index,
                caption,
                selected: isSelectedYear && selectedMonth === index,
                current: today.getFullYear() === currentYear && today.getMonth() === index,
                disabled: isDisabled,
                handleSelect: () => onMonthSelect(index)
            };
        });
    }, [currentYear, minDate, maxDate, locale, isSelectedYear, selectedMonth, today, onMonthSelect]);

    return (
        <CalendarPickerGrid
            id={id}
            columns={columns}
            options={options}
            disabled={disabled}
            onEscape={onEscape}
            ariaLabel={ariaLabel}
            containerRef={containerRef}
        />
    );
};

export default CalendarMonthPicker;
