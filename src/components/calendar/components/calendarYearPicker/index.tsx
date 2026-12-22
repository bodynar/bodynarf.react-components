import { type FC, useMemo } from "react";

import type { ElementRef } from "@bbr/hooks";

import CalendarPickerGrid from "../pickerGrid";
import type { CalendarPickerOption } from "../pickerGrid";

const YEARS_PER_PAGE = 12;

/** Number of columns of the year grid */
const columns = 3;

/** Props for the CalendarYearPicker subcomponent */
export type CalendarYearPickerProps = {
    /** Identifier of the listbox, referred to through `aria-controls` of the year caption */
    id: string;

    /** Accessible name of the listbox */
    ariaLabel: string;

    /** Ref of the listbox */
    containerRef: ElementRef<HTMLDivElement>;

    /** First year of the 12-year range to render */
    yearRangeStart: number;

    /** The actual current year, used to highlight "this year" */
    currentYear: number;

    /** Whether the whole calendar is disabled */
    disabled?: boolean;

    /** The year of the currently selected date, used to highlight the selected cell */
    selectedYear?: number;

    /** Minimum selectable date (inclusive). Years before `minDate.getFullYear()` are disabled */
    minDate?: Date;

    /** Maximum selectable date (inclusive). Years after `maxDate.getFullYear()` are disabled */
    maxDate?: Date;

    /** Called when the user picks a year */
    onYearSelect: (year: number) => void;

    /** Called when Escape is pressed inside the listbox */
    onEscape: () => void;
};

/** 3×4 grid of years covering a 12-year range for year selection */
const CalendarYearPicker: FC<CalendarYearPickerProps> = ({
    id,
    ariaLabel,
    containerRef,
    disabled,
    yearRangeStart,
    currentYear,
    selectedYear,
    minDate,
    maxDate,
    onYearSelect,
    onEscape
}) => {
    const options = useMemo<Array<CalendarPickerOption>>(() => {
        return Array.from({ length: YEARS_PER_PAGE }, (_, i) => {
            const year = yearRangeStart + i;

            const isDisabled =
                year <= 0 ||
                (minDate !== undefined && year < minDate.getFullYear()) ||
                (maxDate !== undefined && year > maxDate.getFullYear());

            return {
                key: year,
                caption: `${year}`,
                selected: year === selectedYear,
                current: year === currentYear,
                disabled: isDisabled,
                handleSelect: () => onYearSelect(year)
            };
        });
    }, [yearRangeStart, minDate, maxDate, selectedYear, currentYear, onYearSelect]);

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

export default CalendarYearPicker;
