import { type FC, useMemo } from "react";

import { getMonthNames } from "@bodynarf/utils";

import type { ElementRef } from "@bbr/hooks";
import Icon from "@bbr/components/icon";

import type { CalendarView } from "../../types";

/** Props for the CalendarHeader subcomponent */
export type CalendarHeaderProps = {
    /** Current display view mode */
    view: CalendarView;

    /** The month/year currently shown in the panel */
    displayDate: Date;

    /** First year of the currently rendered 12-year range (relevant in `year-picker` view only) */
    yearRangeStart: number;

    /** BCP 47 locale tag forwarded to month-name formatting */
    locale: string;

    /** Identifier of the month listbox, referred to through `aria-controls` of the month caption */
    monthPickerId: string;

    /** Identifier of the year listbox, referred to through `aria-controls` of the year caption */
    yearPickerId: string;

    /** Ref of the month caption button: the focus returns to it when the month picker closes */
    monthCaptionRef: ElementRef<HTMLButtonElement>;

    /** Ref of the year caption button: the focus returns to it when the year picker closes */
    yearCaptionRef: ElementRef<HTMLButtonElement>;

    /** Whether the whole calendar is disabled */
    disabled?: boolean;

    /** Whether the previous navigation button should be disabled */
    isPrevDisabled?: boolean;

    /** Whether the next navigation button should be disabled */
    isNextDisabled?: boolean;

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

    /** Called when the user clicks the left (previous) navigation arrow */
    onPrev: () => void;

    /** Called when the user clicks the right (next) navigation arrow */
    onNext: () => void;

    /** Called when the user activates the month caption in day-grid view to open the month picker */
    onMonthClick: () => void;

    /** Called when the user activates the year caption to open the year picker */
    onYearClick: () => void;
};

/** Calendar header: left/right navigation arrows + context-sensitive title */
const CalendarHeader: FC<CalendarHeaderProps> = ({
    view,
    displayDate,
    yearRangeStart,
    locale,
    monthPickerId,
    yearPickerId,
    monthCaptionRef,
    yearCaptionRef,
    onPrev,
    onNext,
    onMonthClick,
    onYearClick,
    disabled = false,
    isPrevDisabled,
    isNextDisabled,
    prevLabel = "Previous",
    nextLabel = "Next"
}) => {
    const year = displayDate.getFullYear();
    const month = displayDate.getMonth();

    // A month of the year always has a name
    const monthName = useMemo(() => getMonthNames(locale, "long")[month]!, [locale, month]);

    return (
        <div className="bbr-calendar__header">
            <button
                type="button"
                onClick={onPrev}
                aria-label={prevLabel}
                className="bbr-calendar__nav-btn"
                disabled={disabled || isPrevDisabled}
            >
                <Icon name="chevron-left" />
            </button>

            {view === "year-picker" && <CalendarTitleYearRange yearRangeStart={yearRangeStart} />}

            {view === "month-picker" && (
                <CalendarTitleYear
                    year={year}
                    disabled={disabled}
                    pickerId={yearPickerId}
                    onYearClick={onYearClick}
                    captionRef={yearCaptionRef}
                />
            )}

            {view === "days" && (
                <CalendarTitleMonthYear
                    year={year}
                    disabled={disabled}
                    monthName={monthName}
                    onYearClick={onYearClick}
                    onMonthClick={onMonthClick}
                    yearPickerId={yearPickerId}
                    monthPickerId={monthPickerId}
                    monthCaptionRef={monthCaptionRef}
                />
            )}

            <button
                type="button"
                onClick={onNext}
                aria-label={nextLabel}
                className="bbr-calendar__nav-btn"
                disabled={disabled || isNextDisabled}
            >
                <Icon name="chevron-right" />
            </button>
        </div>
    );
};

export default CalendarHeader;

// #region Internal components (not exported from index.ts)

/** Props for the year-range title (year-picker view) */
type YearRangeTitleProps = {
    /** First year of the 12-year range */
    yearRangeStart: number;
};

/** Title showing a year range, e.g. "2024 – 2035". Used in year-picker view */
const CalendarTitleYearRange: FC<YearRangeTitleProps> = ({ yearRangeStart }) => (
    <span className="bbr-calendar__title">{`${yearRangeStart} \u2013 ${yearRangeStart + 11}`}</span>
);

/** Props for the single-year title (month-picker view) */
type YearTitleProps = {
    /** The full year displayed in the header */
    year: number;

    /** Identifier of the year listbox opened by the caption */
    pickerId: string;

    /** Ref of the caption button */
    captionRef: ElementRef<HTMLButtonElement>;

    /** Whether the caption cannot be used */
    disabled?: boolean;

    /** Called when the user activates the year caption */
    onYearClick: () => void;
};

/**
 * Title showing a single year, a button that opens the year picker.
 * The caption gives way to the year range while the picker is open, so it is never shown expanded
 */
const CalendarTitleYear: FC<YearTitleProps> = ({ year, pickerId, captionRef, onYearClick, disabled }) => (
    <button
        type="button"
        ref={captionRef}
        disabled={disabled}
        onClick={onYearClick}
        aria-expanded={false}
        aria-haspopup="listbox"
        aria-controls={pickerId}
        className="bbr-calendar__title bbr-calendar__title--clickable"
    >
        {year}
    </button>
);

/** Props for the month + year title (day-grid view) */
type MonthYearTitleProps = {
    /** Localized full month name */
    monthName: string;

    /** The full year displayed in the header */
    year: number;

    /** Identifier of the month listbox opened by the month caption */
    monthPickerId: string;

    /** Identifier of the year listbox opened by the year caption */
    yearPickerId: string;

    /** Ref of the month caption button */
    monthCaptionRef: ElementRef<HTMLButtonElement>;

    /** Whether the captions cannot be used */
    disabled?: boolean;

    /** Called when the user activates the month caption */
    onMonthClick: () => void;

    /** Called when the user activates the year caption */
    onYearClick: () => void;
};

/** Title showing month and year, each part a button that opens its picker. Used in day-grid view */
const CalendarTitleMonthYear: FC<MonthYearTitleProps> = ({
    monthName,
    year,
    monthPickerId,
    yearPickerId,
    monthCaptionRef,
    onMonthClick,
    onYearClick,
    disabled
}) => (
    <span className="bbr-calendar__title">
        <button
            type="button"
            disabled={disabled}
            ref={monthCaptionRef}
            aria-expanded={false}
            onClick={onMonthClick}
            aria-haspopup="listbox"
            aria-controls={monthPickerId}
            className="bbr-calendar__title-part bbr-calendar__title-part--clickable"
        >
            {monthName}
        </button>
        <button
            type="button"
            disabled={disabled}
            onClick={onYearClick}
            aria-expanded={false}
            aria-haspopup="listbox"
            aria-controls={yearPickerId}
            className="bbr-calendar__title-part bbr-calendar__title-part--clickable"
        >
            {year}
        </button>
    </span>
);

// #endregion Internal components
