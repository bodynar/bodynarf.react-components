import { type FC, useMemo, useState } from "react";

import { getClassName, getWeekdayLabels, isNullish, startOfDay } from "@bodynarf/utils";

import { getTabStopIndex, useElementRef, useKeyboardNavigation } from "@bbr/hooks";

import { type DayCell, type FirstDayOfWeek, buildDayCells } from "../../utils";

/** Props for the CalendarDaysGrid subcomponent */
export type CalendarDaysGridProps = {
    /** The month/year whose days are rendered */
    displayDate: Date;

    /** The current day, normalized to midnight: the day marked as today */
    today: Date;

    /** BCP 47 locale tag forwarded to weekday label formatting */
    locale: string;

    /** Whether the whole calendar is disabled: no day can be picked or focused */
    disabled?: boolean;

    /**
     * Day the week starts on: `0` — Sunday, `1` — Monday.
     * The weekday labels and the order of the cells follow it
     * @default 1
     */
    firstDayOfWeek?: FirstDayOfWeek;

    /** The currently selected date, if any */
    selectedDate?: Date;

    /** Minimum selectable date (inclusive). Days before this are disabled */
    minDate?: Date;

    /** Maximum selectable date (inclusive). Days after this are disabled */
    maxDate?: Date;

    /** Start of a selected date range. When set, suppresses single-selection styling */
    rangeStart?: Date;

    /** End of a confirmed date range */
    rangeEnd?: Date;

    /** Hover preview date — used to show a tentative range end while the user is
     *  choosing the second bound. Only meaningful when rangeStart is set and rangeEnd is not */
    hoverDate?: Date;

    /** Called when the user clicks a day cell */
    onDayClick: (date: Date) => void;

    /** Called when the pointer enters a day cell; undefined when pointer leaves the grid */
    onDayHover?: (date: Date | undefined) => void;
};

/** Number of days in a row of the grid */
const daysPerRow = 7;

/** Selector of the day cells inside the grid */
const daySelector = ".bbr-calendar__day";

/** Selector of the rows of the grid: the arrows move the focus inside a row and between the rows */
const rowSelector = ".bbr-calendar__row";

/** Returns the BEM modifier class for a day cell based on the active date range. */
function computeRangeClass(cellDate: Date, rangeStart: Date | undefined, rangeEnd: Date | undefined, hoverDate: Date | undefined): string {
    if (!rangeStart) {
        return "";
    }

    const cellTime = startOfDay(cellDate).getTime();
    const startTime = startOfDay(rangeStart).getTime();
    const effectiveEnd = rangeEnd ?? hoverDate;

    if (!effectiveEnd) {
        return cellTime === startTime ? "bbr-calendar__day--range-anchor" : "";
    }

    const endTime = startOfDay(effectiveEnd).getTime();
    const lo = Math.min(startTime, endTime);
    const hi = Math.max(startTime, endTime);

    if (lo === hi) {
        return cellTime === lo ? "bbr-calendar__day--range-anchor" : "";
    }

    if (cellTime === lo) {
        return "bbr-calendar__day--range-start";
    }
    if (cellTime === hi) {
        return "bbr-calendar__day--range-end";
    }
    if (cellTime > lo && cellTime < hi) {
        return "bbr-calendar__day--in-range";
    }

    return "";
}

/** Splits the flat list of cells into the rows of the grid */
const chunkIntoRows = (cells: ReadonlyArray<DayCell>): Array<Array<DayCell>> => {
    const rows: Array<Array<DayCell>> = [];

    for (let index = 0; index < cells.length; index += daysPerRow) {
        rows.push(cells.slice(index, index + daysPerRow));
    }

    return rows;
};

/**
 * Calendar days grid: weekday headers + day cells laid out in a 7-column grid.
 * A WAI-ARIA grid with a single Tab stop: the arrow keys, Home and End move the focus between the days,
 * and the stop stands on the day that has the focus while the focus is in the grid; once it leaves the grid,
 * the stop returns to the selected day
 */
const CalendarDaysGrid: FC<CalendarDaysGridProps> = ({
    displayDate,
    today,
    disabled = false,
    firstDayOfWeek = 1,
    selectedDate,
    minDate,
    maxDate,
    locale,
    rangeStart,
    rangeEnd,
    hoverDate,
    onDayClick,
    onDayHover
}) => {
    const gridRef = useElementRef<HTMLDivElement>();

    // The labels come Monday first: a week that starts on Sunday takes the last one to the front
    const weekdayLabels = useMemo(() => {
        const labels = getWeekdayLabels(locale);

        return firstDayOfWeek === 1 ? labels : [...labels.slice(6), ...labels.slice(0, 6)];
    }, [locale, firstDayOfWeek]);

    const days = useMemo<DayCell[]>(
        () => buildDayCells(displayDate, today, selectedDate, minDate, maxDate, firstDayOfWeek),
        [displayDate, today, selectedDate, minDate, maxDate, firstDayOfWeek]
    );

    const rows = useMemo(() => chunkIntoRows(days), [days]);

    /** Index of the day that stands in the Tab order while no day of the grid keeps the focus: the selected one or the first enabled one */
    const selectedTabIndex = useMemo(
        () => getTabStopIndex(days.map((cell) => ({ selected: cell.isSelected, disabled: cell.isDisabled }))),
        [days]
    );

    /**
     * Start of the day the focus stands on in the grid; `null` while the focus is outside of it and until it comes there.
     * The day keeps the Tab order while it has the focus; when the month changes or the focus leaves the grid,
     * the stop returns to the selected day
     */
    const [focusedDay, setFocusedDay] = useState<number | null>(null);

    const tabStopIndex = useMemo(() => {
        const focusedIndex = isNullish(focusedDay) ? -1 : days.findIndex((cell) => !cell.isDisabled && cell.date.getTime() === focusedDay);

        return focusedIndex === -1 ? selectedTabIndex : focusedIndex;
    }, [days, focusedDay, selectedTabIndex]);

    const { handleKeyDown } = useKeyboardNavigation({
        containerRef: gridRef,
        itemSelector: daySelector,
        groupSelector: rowSelector,
        orientation: "horizontal"
    });

    const isRangeMode = !!rangeStart;

    return (
        <div className="bbr-calendar__body">
            <div
                role="grid"
                ref={gridRef}
                onKeyDown={handleKeyDown}
                className="bbr-calendar__days"
                onMouseLeave={() => onDayHover?.(undefined)}
                onBlur={(event) => {
                    // The stop stands on the day that has the focus alone: once the focus leaves the grid, it returns to the selected day
                    const isFocusInside = event.relatedTarget instanceof Node && event.currentTarget.contains(event.relatedTarget);

                    if (!isFocusInside) {
                        setFocusedDay(null);
                    }
                }}
            >
                <div role="row" className="bbr-calendar__weekdays">
                    {weekdayLabels.map((label) => (
                        <span
                            key={label}

                            role="columnheader"
                            className="bbr-calendar__weekday"
                        >
                            {label}
                        </span>
                    ))}
                </div>

                {rows.map((row) => (
                    <div
                        key={row[0]!.date.toISOString()}

                        role="row"
                        className="bbr-calendar__row"
                    >
                        {row.map((cell) => {
                            const flatIndex = days.indexOf(cell);
                            const rangeClass = computeRangeClass(cell.date, rangeStart, rangeEnd, hoverDate);

                            // The ends of the range are the selected days of the range mode
                            const isRangeBound =
                                rangeClass === "bbr-calendar__day--range-start" ||
                                rangeClass === "bbr-calendar__day--range-end" ||
                                rangeClass === "bbr-calendar__day--range-anchor";

                            const isSelected = cell.isSelected || isRangeBound;
                            const isDisabled = disabled || cell.isDisabled;

                            const dayClassName = getClassName([
                                "bbr-calendar__day",
                                cell.isToday ? "bbr-calendar__day--today" : "",
                                !isRangeMode && cell.isSelected ? "bbr-calendar__day--selected" : "",
                                !cell.isCurrentMonth ? "bbr-calendar__day--other-month" : "",
                                isDisabled ? "bbr-calendar__day--disabled" : "",
                                rangeClass
                            ]);

                            return (
                                <button
                                    key={cell.date.toISOString()}

                                    type="button"
                                    role="gridcell"
                                    disabled={isDisabled}
                                    className={dayClassName}
                                    aria-selected={isSelected}
                                    onClick={() => onDayClick(cell.date)}
                                    onMouseEnter={() => onDayHover?.(cell.date)}
                                    aria-current={cell.isToday ? "date" : undefined}
                                    onFocus={() => setFocusedDay(cell.date.getTime())}
                                    tabIndex={flatIndex === tabStopIndex && !isDisabled ? 0 : -1}
                                >
                                    <span className="bbr-calendar__day-inner">{cell.date.getDate()}</span>
                                </button>
                            );
                        })}
                    </div>
                ))}
            </div>
        </div>
    );
};

export default CalendarDaysGrid;
