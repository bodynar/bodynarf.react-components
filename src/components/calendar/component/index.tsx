import { type FC, useCallback, useEffect, useMemo, useRef, useState } from "react";

import { getClassName, isNotNullish, isNullish, isSameDay, startOfDay, getToday, toISODateString } from "@bodynarf/utils";

import { ElementSize } from "@bbr/types";
import { getElementColorClassName, getSizeClassName, mapDataAttributes, warnInDevelopment } from "@bbr/utils";
import { useElementRef, useStableId } from "@bbr/hooks";

import "../../../styles/tokens.scss";
import "./style.scss";

import type { CalendarProps, CalendarView } from "../types";

import CalendarHeader from "../components/calendarHeader";
import CalendarDaysGrid from "../components/calendarDaysGrid";
import CalendarMonthPicker from "../components/calendarMonthPicker";
import CalendarYearPicker from "../components/calendarYearPicker";
import CalendarFooter from "../components/calendarFooter";

const YEARS_PER_PAGE = 12;

/** Where the focus goes after the view changes */
type PendingFocus = "picker" | "caption";

/** A request to move the focus: a new object every time, so each one is handled once */
type FocusRequest = { target: PendingFocus };

/** Calendar panel component */
const Calendar: FC<CalendarProps> = ({
    value,
    disabled = false,
    firstDayOfWeek = 1,
    allowSameDaySelect = false,
    onChange,
    name,
    onBlur,
    style,
    size = ElementSize.Normal,
    minDate,
    maxDate,
    todayButtonConfig,
    clearButtonConfig,
    initialView,
    locale = "en-US",
    rangeStart,
    rangeEnd,
    hoverDate,
    onDayHover,
    prevLabel = "Previous",
    nextLabel = "Next",
    monthPickerLabel = "Select month",
    yearPickerLabel = "Select year",

    className,
    title,
    data
}) => {
    // Taken at every render: all the parts of the calendar compare against the same day,
    // and a page left open over midnight marks the new day
    const today = getToday();

    // The month of `value`: the calendar shows it when the value is set from outside
    const valueMonth = isNotNullish(value) ? value.getFullYear() * 12 + value.getMonth() : undefined;

    const [displayDate, setDisplayDate] = useState<Date>(() => {
        const base = value ?? getToday();
        return new Date(base.getFullYear(), base.getMonth(), 1);
    });

    const [view, setView] = useState<CalendarView>(() => {
        if (initialView === "year") return "year-picker";
        if (initialView === "month") return "month-picker";

        return "days";
    });

    const [yearRangeStart, setYearRangeStart] = useState<number>(() => {
        const baseYear = value?.getFullYear() ?? getToday().getFullYear();
        return baseYear - (baseYear % YEARS_PER_PAGE);
    });

    const [focusRequest, setFocusRequest] = useState<FocusRequest>();
    const handledFocusRequestRef = useRef<FocusRequest | undefined>(undefined);

    const monthPickerRef = useElementRef<HTMLDivElement>();
    const yearPickerRef = useElementRef<HTMLDivElement>();
    const monthCaptionRef = useElementRef<HTMLButtonElement>();
    const yearCaptionRef = useElementRef<HTMLButtonElement>();

    const baseId = useStableId();

    const shownValueMonth = useRef(valueMonth);

    useEffect(() => {
        if (shownValueMonth.current === valueMonth || isNullish(value)) {
            return;
        }

        shownValueMonth.current = valueMonth;

        setDisplayDate(new Date(value.getFullYear(), value.getMonth(), 1));
        setView("days");
    }, [valueMonth, value]);

    const isPrevDisabled = useMemo(() => {
        if (view === "month-picker" && displayDate.getFullYear() <= 1) {
            return true;
        }

        if (view === "year-picker" && yearRangeStart <= 1) {
            return true;
        }

        if (isNullish(minDate)) {
            return false;
        }

        const min = startOfDay(minDate);

        if (view === "days") {
            // last day of the previous month
            const lastDayOfPrevMonth = new Date(displayDate.getFullYear(), displayDate.getMonth(), 0);
            return lastDayOfPrevMonth < min;
        }

        if (view === "month-picker") {
            return displayDate.getFullYear() - 1 < min.getFullYear();
        }

        // year-picker: prev range ends at yearRangeStart - 1
        return yearRangeStart - 1 < min.getFullYear();
    }, [view, displayDate, yearRangeStart, minDate]);

    const isNextDisabled = useMemo(() => {
        if (isNullish(maxDate)) {
            return false;
        }

        const max = startOfDay(maxDate);

        if (view === "days") {
            // first day of the next month
            const firstDayOfNextMonth = new Date(displayDate.getFullYear(), displayDate.getMonth() + 1, 1);
            return firstDayOfNextMonth > max;
        }

        if (view === "month-picker") {
            return displayDate.getFullYear() + 1 > max.getFullYear();
        }

        // year-picker: next range starts at yearRangeStart + YEARS_PER_PAGE
        return yearRangeStart + YEARS_PER_PAGE > max.getFullYear();
    }, [view, displayDate, yearRangeStart, maxDate]);

    const todayInRange = useMemo(() => {
        const min = isNotNullish(minDate) ? startOfDay(minDate) : null;
        const max = isNotNullish(maxDate) ? startOfDay(maxDate) : null;

        return (min === null || today >= min) && (max === null || today <= max);
    }, [today, minDate, maxDate]);

    const handlePrev = useCallback(() => {
        if (view === "days") {
            setDisplayDate((d) => new Date(d.getFullYear(), d.getMonth() - 1, 1));
        } else if (view === "month-picker") {
            setDisplayDate((d) => new Date(d.getFullYear() - 1, d.getMonth(), 1));
        } else {
            setYearRangeStart((y) => y - YEARS_PER_PAGE);
        }
    }, [view]);

    const handleNext = useCallback(() => {
        if (view === "days") {
            setDisplayDate((d) => new Date(d.getFullYear(), d.getMonth() + 1, 1));
        } else if (view === "month-picker") {
            setDisplayDate((d) => new Date(d.getFullYear() + 1, d.getMonth(), 1));
        } else {
            setYearRangeStart((y) => y + YEARS_PER_PAGE);
        }
    }, [view]);

    const handleMonthClick = useCallback(() => {
        setView("month-picker");
        setFocusRequest({ target: "picker" });
    }, []);

    const handleYearClick = useCallback(() => {
        setYearRangeStart(() => {
            const curYear = displayDate.getFullYear();
            return curYear - (curYear % YEARS_PER_PAGE);
        });

        setView("year-picker");
        setFocusRequest({ target: "picker" });
    }, [displayDate]);

    const handleMonthSelect = useCallback((month: number) => {
        setDisplayDate((d) => new Date(d.getFullYear(), month, 1));
        setView("days");
        setFocusRequest({ target: "caption" });
    }, []);

    const handleYearSelect = useCallback((year: number) => {
        setDisplayDate((d) => new Date(year, d.getMonth(), 1));
        setView("month-picker");
        setFocusRequest({ target: "picker" });
    }, []);

    // Escape closes one level: the year picker gives way to the month one, that one — to the days
    const handlePickerEscape = useCallback(() => {
        setView(view === "year-picker" ? "month-picker" : "days");
        setFocusRequest({ target: "caption" });
    }, [view]);

    const handleDayClick = useCallback(
        (date: Date) => {
            if (!allowSameDaySelect && isNotNullish(value) && isSameDay(date, value)) {
                return;
            }

            onChange?.(date);
        },
        [allowSameDaySelect, onChange, value]
    );

    const handleTodayClick = useCallback(() => {
        onChange?.(today);

        setDisplayDate(new Date(today.getFullYear(), today.getMonth(), 1));
        setView("days");
    }, [onChange, today]);

    const handleClearClick = useCallback(() => {
        onChange?.(undefined);
    }, [onChange]);

    // Runs after the commit that changes the view: the caption that opened the picker is gone by then,
    // so the focus lands on the picker; after a pick or an Escape it comes back to the caption
    useEffect(() => {
        if (isNullish(focusRequest) || focusRequest === handledFocusRequestRef.current) {
            return;
        }

        handledFocusRequestRef.current = focusRequest;

        if (focusRequest.target === "caption") {
            (view === "days" ? monthCaptionRef : yearCaptionRef).current?.focus();
        } else {
            const picker = view === "month-picker" ? monthPickerRef : yearPickerRef;

            picker.current?.querySelector<HTMLElement>("[tabindex='0']")?.focus();
        }
    }, [focusRequest, view, monthCaptionRef, yearCaptionRef, monthPickerRef, yearPickerRef]);

    useEffect(() => {
        if (isNullish(value)) {
            return;
        }

        const min = isNotNullish(minDate) ? startOfDay(minDate) : null;
        const max = isNotNullish(maxDate) ? startOfDay(maxDate) : null;

        if ((min !== null && value < min) || (max !== null && value > max)) {
            warnInDevelopment(
                `[Calendar] Pre-selected value ${value.toISOString()} is outside the allowed range ` +
                    `[${min?.toISOString() ?? "\u2212\u221e"}, ${max?.toISOString() ?? "+\u221e"}]. It will be cleared.`
            );

            onChange?.(undefined);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const monthPickerId = `${baseId}-month-picker`;
    const yearPickerId = `${baseId}-year-picker`;

    const effectiveTodayConfig = todayInRange ? todayButtonConfig : undefined;

    const calendarClassName = getClassName([
        "bbr-calendar",
        className,
        getSizeClassName(size, ElementSize.Normal),
        getElementColorClassName(style),
        disabled ? "bbr-calendar--disabled" : "",
        allowSameDaySelect ? "bbr-calendar--same-day-select" : ""
    ]);

    const dataAttributes = isNullish(data) ? undefined : mapDataAttributes(data);

    return (
        <div
            {...dataAttributes}

            title={title}
            onBlur={onBlur}
            className={calendarClassName}
        >
            {isNotNullish(name) ? (
                <input name={name} type="hidden" disabled={disabled} value={isNullish(value) ? "" : toISODateString(value)} />
            ) : null}

            <CalendarHeader
                view={view}
                locale={locale}
                disabled={disabled}
                onPrev={handlePrev}
                onNext={handleNext}
                prevLabel={prevLabel}
                nextLabel={nextLabel}
                displayDate={displayDate}
                yearPickerId={yearPickerId}
                monthPickerId={monthPickerId}
                onYearClick={handleYearClick}
                onMonthClick={handleMonthClick}
                yearRangeStart={yearRangeStart}
                isPrevDisabled={isPrevDisabled}
                isNextDisabled={isNextDisabled}
                yearCaptionRef={yearCaptionRef}
                monthCaptionRef={monthCaptionRef}
            />

            {view === "days" && (
                <CalendarDaysGrid
                    today={today}
                    locale={locale}
                    minDate={minDate}
                    maxDate={maxDate}
                    disabled={disabled}
                    rangeEnd={rangeEnd}
                    selectedDate={value}
                    hoverDate={hoverDate}
                    onDayHover={onDayHover}
                    rangeStart={rangeStart}
                    displayDate={displayDate}
                    onDayClick={handleDayClick}
                    firstDayOfWeek={firstDayOfWeek}
                />
            )}

            {view === "month-picker" && (
                <CalendarMonthPicker
                    today={today}
                    locale={locale}
                    minDate={minDate}
                    maxDate={maxDate}
                    id={monthPickerId}
                    disabled={disabled}
                    selectedDate={value}
                    displayDate={displayDate}
                    ariaLabel={monthPickerLabel}
                    onEscape={handlePickerEscape}
                    containerRef={monthPickerRef}
                    onMonthSelect={handleMonthSelect}
                />
            )}

            {view === "year-picker" && (
                <CalendarYearPicker
                    minDate={minDate}
                    maxDate={maxDate}
                    id={yearPickerId}
                    disabled={disabled}
                    ariaLabel={yearPickerLabel}
                    containerRef={yearPickerRef}
                    onEscape={handlePickerEscape}
                    yearRangeStart={yearRangeStart}
                    onYearSelect={handleYearSelect}
                    currentYear={today.getFullYear()}
                    selectedYear={value?.getFullYear()}
                />
            )}

            <CalendarFooter
                size={size}
                disabled={disabled}
                hasValue={isNotNullish(value)}
                onTodayClick={handleTodayClick}
                onClearClick={handleClearClick}
                clearButtonConfig={clearButtonConfig}
                todayButtonConfig={effectiveTodayConfig}
                isTodaySelected={isNotNullish(value) && isSameDay(value, today)}
            />
        </div>
    );
};

export default Calendar;
