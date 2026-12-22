import {
    type ChangeEvent,
    type FocusEvent,
    type KeyboardEvent,
    type MouseEvent as ReactMouseEvent,
    forwardRef,
    useCallback,
    useEffect,
    useMemo,
    useRef,
    useState
} from "react";

import { getClassName, isNotNullish, isNullish } from "@bodynarf/utils";

import { ElementSize } from "@bbr/types";
import { useElementRef, useKeyboardNavigation, useMergeRefs } from "@bbr/hooks";
import { getFieldAriaAttributes, getFieldHintId, getSizeClassName, getStyleClassName, mapDataAttributes } from "@bbr/utils";
import Icon from "@bbr/components/icon";
import InternalHint from "@bbr/internalComponent/hint";
import { renderControlWithAddons } from "@bbr/internalComponent/renderAddon";
import Popover, { PopoverPosition } from "@bbr/components/popover";

import type { TimePickerProps, TimeValue } from "../../types";

/** AM/PM period for the 12-hour mode. */
type TimePeriod = "AM" | "PM";

/** Mask segments the caret can live in. */
type TimeSegment = "hours" | "minutes" | "seconds";

/** Picker column kinds (mask segments plus the AM/PM column). */
type PickerColumn = TimeSegment | "period";

/** Descriptor of a single picker popover column. */
type PickerColumnConfig = {
    /** Column kind */
    column: PickerColumn;

    /** Cells to render */
    cells: ReadonlyArray<number | TimePeriod>;

    /** Accessible column label */
    label: string;
};

/** Place of a cell in the picker: its column and its value. */
type PickerCell = {
    /** Column kind */
    column: PickerColumn;

    /** Cell value */
    cellValue: number | TimePeriod;
};

/** Props of the time picker field: everything of {@link TimePickerProps} but the label, which the wrapper renders */
export type TimePickerFieldProps = Omit<TimePickerProps, "label"> & {
    /** Identifier of the input: the label and the hint refer to it */
    id: string;
};

/** Mask separator character. */
const SEPARATOR = ":";

/** Hours available in the 24-hour picker column (0-23). */
const HOURS_24: ReadonlyArray<number> = Array.from({ length: 24 }, (_, i) => i);

/** Hours available in the 12-hour picker column (1-12). */
const HOURS_12: ReadonlyArray<number> = Array.from({ length: 12 }, (_, i) => i + 1);

/** Minutes / seconds available in the picker columns (0-59). */
const MINUTES_SECONDS: ReadonlyArray<number> = Array.from({ length: 60 }, (_, i) => i);

/** AM/PM cells of the period picker column. */
const PERIODS: ReadonlyArray<TimePeriod> = ["AM", "PM"];

/** Mask length: "HH:mm" => 5, "HH:mm:ss" => 8. */
const getMaskLength = (showSeconds: boolean): number => (showSeconds ? 8 : 5);

/** Segment [start, end) ranges within the masked text. */
const SEGMENT_RANGES: Record<TimeSegment, [number, number]> = {
    hours: [0, 2],
    minutes: [3, 5],
    seconds: [6, 8]
};

/** Check if a mask position holds the separator. */
const isSeparatorPosition = (position: number): boolean => position === 2 || position === 5;

/** Default placeholder for the current mask. */
const getMaskPlaceholder = (showSeconds: boolean, use12Hours: boolean): string =>
    `${use12Hours ? "hh" : "HH"}:mm${showSeconds ? ":ss" : ""}`;

/** Pad a number to 2 digits. */
const pad2 = (value: number): string => value.toString().padStart(2, "0");

/** Convert a 24h hour (0-23) to a 12h hour (1-12) and its AM/PM period. */
const to12h = (hours: number): { hour12: number; period: TimePeriod } => {
    const period: TimePeriod = hours < 12 ? "AM" : "PM";
    const mod = hours % 12;

    return { hour12: mod === 0 ? 12 : mod, period };
};

/** Convert a 12h hour and period back to a 24h hour (0-23). */
const from12h = (hour12: number, period: TimePeriod): number => {
    if (period === "AM") {
        return hour12 === 12 ? 0 : hour12;
    }

    return hour12 === 12 ? 12 : hour12 + 12;
};

/**
 * Build the value that selecting a picker cell would produce.
 * Returns undefined when the cell kind does not match the column.
 */
const buildCellCandidate = (
    column: PickerColumn,
    cellValue: number | TimePeriod,
    base: TimeValue,
    activePeriod: TimePeriod,
    use12Hours: boolean,
    showSeconds: boolean
): TimeValue | undefined => {
    const seconds = showSeconds ? (base.seconds ?? 0) : undefined;

    switch (column) {
        case "hours": {
            if (typeof cellValue !== "number") {
                return undefined;
            }

            return {
                hours: use12Hours ? from12h(cellValue, activePeriod) : cellValue,
                minutes: base.minutes,
                seconds
            };
        }
        case "minutes": {
            if (typeof cellValue !== "number") {
                return undefined;
            }

            return { hours: base.hours, minutes: cellValue, seconds };
        }
        case "seconds": {
            if (typeof cellValue !== "number") {
                return undefined;
            }

            return { hours: base.hours, minutes: base.minutes, seconds: cellValue };
        }
        case "period": {
            if (typeof cellValue !== "string") {
                return undefined;
            }

            return {
                hours: from12h(to12h(base.hours).hour12, cellValue),
                minutes: base.minutes,
                seconds
            };
        }
    }
};

/** Check if a cell matches the value. */
const isCellActiveValue = (
    column: PickerColumn,
    cellValue: number | TimePeriod,
    value: TimeValue | undefined,
    displayPeriod: TimePeriod,
    use12Hours: boolean
): boolean => {
    if (column === "period") {
        return displayPeriod === cellValue;
    }

    if (isNullish(value)) {
        return false;
    }

    switch (column) {
        case "hours":
            return (use12Hours ? to12h(value.hours).hour12 : value.hours) === cellValue;
        case "minutes":
            return value.minutes === cellValue;
        case "seconds":
            return (value.seconds ?? 0) === cellValue;
        default:
            return false;
    }
};

/**
 * Validate a single typed character at a mask position.
 * Returns the character when accepted, or "" when it must be rejected.
 */
const validateCharAtPosition = (char: string, position: number, currentText: string, use12Hours: boolean): string => {
    // Separator positions accept only the separator itself
    if (isSeparatorPosition(position)) {
        return char === SEPARATOR ? SEPARATOR : "";
    }

    if (!/^\d$/.test(char)) {
        return "";
    }

    const digit = parseInt(char, 10);

    // Hours segment
    if (position < 2) {
        if (position === 0) {
            return digit > (use12Hours ? 1 : 2) ? "" : char;
        }

        const firstDigit = parseInt(currentText[0] ?? "0", 10);

        if (use12Hours) {
            if (firstDigit === 0 && digit === 0) {
                return ""; // 12h hours cannot be 00
            }

            if (firstDigit === 1 && digit > 2) {
                return ""; // 12h hours cap at 12
            }
        } else if (firstDigit === 2 && digit > 3) {
            return ""; // 24h hours cap at 23
        }

        return char;
    }

    // Minutes / seconds: first digit capped at 5
    if (position === 3 || position === 6) {
        return digit > 5 ? "" : char;
    }

    return char;
};

/** Format a TimeValue into masked display text. */
const formatMaskedValue = (value: TimeValue | undefined, showSeconds: boolean, use12Hours: boolean): string => {
    if (isNullish(value)) {
        return "";
    }

    const hours = use12Hours ? to12h(value.hours).hour12 : value.hours;
    const core = `${pad2(hours)}:${pad2(value.minutes)}`;

    return showSeconds ? `${core}:${pad2(value.seconds ?? 0)}` : core;
};

const isSameTime = (left: TimeValue | undefined, right: TimeValue | undefined): boolean =>
    left?.hours === right?.hours && left?.minutes === right?.minutes && (left?.seconds ?? 0) === (right?.seconds ?? 0);

/** Parse complete masked text into a TimeValue. Returns undefined while incomplete or invalid. */
const parseMaskedValue = (text: string, showSeconds: boolean, use12Hours: boolean, period: TimePeriod): TimeValue | undefined => {
    if (text.length !== getMaskLength(showSeconds)) {
        return undefined;
    }

    const hoursRaw = text.substring(0, 2);
    const minutesRaw = text.substring(3, 5);
    const secondsRaw = text.substring(6, 8);

    if (!/^\d+$/.test(hoursRaw) || !/^\d+$/.test(minutesRaw)) {
        return undefined;
    }

    if (showSeconds && !/^\d+$/.test(secondsRaw)) {
        return undefined;
    }

    const hour12 = parseInt(hoursRaw, 10);

    return {
        hours: use12Hours ? from12h(hour12, period) : hour12,
        minutes: parseInt(minutesRaw, 10),
        seconds: showSeconds ? parseInt(secondsRaw, 10) : undefined
    };
};

/** Convert a "HH:MM[:SS]" bound string to seconds. Returns undefined when malformed. */
const boundToSeconds = (bound: string | undefined): number | undefined => {
    if (isNullish(bound) || bound.length === 0) {
        return undefined;
    }

    const parts = bound.split(":");

    const hours = parseInt(parts[0] ?? "", 10);
    const minutes = parseInt(parts[1] ?? "0", 10);
    const seconds = parts.length > 2 ? parseInt(parts[2] ?? "0", 10) : 0;

    if (isNaN(hours) || isNaN(minutes) || isNaN(seconds)) {
        return undefined;
    }

    return hours * 3600 + minutes * 60 + seconds;
};

/**
 * Time picker field — masked input or popover picker
 */
const TimePickerField = forwardRef<HTMLInputElement, TimePickerFieldProps>(function TimePickerField(
    {
        defaultValue,
        value,
        onValueChange,
        validationState,
        name,
        id,
        required,
        style,
        size = ElementSize.Normal,
        readonly = false,
        disabled = false,
        rounded = false,
        loading = false,
        autoFocus = false,
        onBlur,
        onFocus,
        onKeyDown,
        onKeyUp,
        showSeconds = false,
        min,
        max,
        placeholder,
        use12Hours = false,
        clearable = false,
        clearTitle = "Clear",
        periodToggleLabel = "Toggle AM/PM",
        columnLabels,
        variant = "input",
        autoComplete,
        pattern,
        inputMode,

        className,
        title,
        data,
        hint,
        addonLeft,
        addonRight
    },
    ref
) {
    const maskLength = getMaskLength(showSeconds);
    const sizeClassName = getSizeClassName(size, ElementSize.Normal);
    const inputName = name ?? id;

    const {
        hours: hoursColumnLabel,
        minutes: minutesColumnLabel,
        seconds: secondsColumnLabel,
        period: periodColumnLabel
    } = columnLabels ?? {};

    const inputRef = useElementRef<HTMLInputElement>();
    const mergedRef = useMergeRefs([ref, inputRef]);

    /** Caret range to re-apply after arrow key stepping replaced the text. */
    const selectionRef = useRef<[number, number] | undefined>(undefined);

    /** The picker is about to open from the keyboard: the focus moves into it once it is mounted */
    const focusPickerRef = useRef(false);

    /** Picker columns for the current configuration: hours and minutes, then the enabled seconds and AM/PM ones */
    const pickerColumns = useMemo<ReadonlyArray<PickerColumnConfig>>(
        () => [
            { column: "hours", cells: use12Hours ? HOURS_12 : HOURS_24, label: hoursColumnLabel ?? "Hours" },
            { column: "minutes", cells: MINUTES_SECONDS, label: minutesColumnLabel ?? "Minutes" },
            ...(showSeconds ? [{ column: "seconds" as const, cells: MINUTES_SECONDS, label: secondsColumnLabel ?? "Seconds" }] : []),
            ...(use12Hours ? [{ column: "period" as const, cells: PERIODS, label: periodColumnLabel ?? "AM or PM" }] : [])
        ],
        [showSeconds, use12Hours, hoursColumnLabel, minutesColumnLabel, secondsColumnLabel, periodColumnLabel]
    );

    /** Sticky flag: the component stays controlled once a value has been provided. */
    const [everControlled] = useState(() => isNotNullish(value));

    const [internalValue, setInternalValue] = useState<TimeValue | undefined>(defaultValue);
    const [period, setPeriod] = useState<TimePeriod>(() => (isNullish(defaultValue) ? "AM" : to12h(defaultValue.hours).period));
    const [text, setText] = useState<string>(() => formatMaskedValue(defaultValue, showSeconds, use12Hours));
    const [pickerVisible, setPickerVisible] = useState(false);

    const isControlled = useMemo(() => everControlled || isNotNullish(value), [everControlled, value]);

    const currentValue = useMemo(() => (isControlled ? value : internalValue), [isControlled, value, internalValue]);

    /** Period shown in the picker: derived from the committed value, or the remembered one. */
    const displayPeriod: TimePeriod = useMemo(
        () => (isNotNullish(currentValue) ? to12h(currentValue.hours).period : period),
        [currentValue, period]
    );

    const minSeconds = useMemo(() => boundToSeconds(min), [min]);
    const maxSeconds = useMemo(() => boundToSeconds(max), [max]);

    /** Seconds since midnight of a value */
    const toSeconds = useCallback(
        (candidate: TimeValue): number => candidate.hours * 3600 + candidate.minutes * 60 + (candidate.seconds ?? 0),
        []
    );

    /** Check a value against optional min/max bounds. */
    const isInRange = useCallback(
        (candidate: TimeValue): boolean => {
            const seconds = candidate.hours * 3600 + candidate.minutes * 60 + (candidate.seconds ?? 0);

            if (isNotNullish(minSeconds) && seconds < minSeconds) {
                return false;
            }

            if (isNotNullish(maxSeconds) && seconds > maxSeconds) {
                return false;
            }

            return true;
        },
        [minSeconds, maxSeconds]
    );

    const commit = useCallback(
        (next: TimeValue | undefined) => {
            if (!isControlled) {
                setInternalValue(next);
            }

            onValueChange?.(next);
        },
        [isControlled, onValueChange]
    );

    // Sync the internal mirror and the display with external value changes (controlled mode).
    // The sticky controlled flag keeps currentValue consistent after the controlled
    // value is cleared to undefined (e.g. by the clear button).
    useEffect(() => {
        if (!isControlled) {
            return;
        }

        setInternalValue(value);
        setText(formatMaskedValue(value, showSeconds, use12Hours));

        if (isNotNullish(value)) {
            setPeriod(to12h(value.hours).period);
        }
    }, [value, isControlled, showSeconds, use12Hours]);

    // Restore the caret selection after arrow key stepping replaced the text
    useEffect(() => {
        if (isNullish(selectionRef.current) || isNullish(inputRef.current)) {
            return;
        }

        inputRef.current.setSelectionRange(selectionRef.current[0], selectionRef.current[1]);
        selectionRef.current = undefined;
    }, [text, inputRef]);

    /**
     * Whether a picker cell cannot be picked. A cell of the hours or the period column keeps the minutes
     * of the current value, so it stays enabled while any minute of its hour is inside the allowed range:
     * the pick is then cut to the nearest bound (with `min="09:30"` the hour `09` gives `09:30`)
     */
    const isCellDisabled = useCallback(
        (column: PickerColumn, cellValue: number | TimePeriod): boolean => {
            const base = currentValue ?? { hours: 0, minutes: 0, seconds: 0 };
            const candidate = buildCellCandidate(column, cellValue, base, displayPeriod, use12Hours, showSeconds);

            if (isNullish(candidate)) {
                return true;
            }

            if (isInRange(candidate)) {
                return false;
            }

            if (column !== "hours" && column !== "period") {
                return true;
            }

            const hourStart = candidate.hours * 3600;

            return (isNotNullish(minSeconds) && hourStart + 3599 < minSeconds) || (isNotNullish(maxSeconds) && hourStart > maxSeconds);
        },
        [currentValue, displayPeriod, use12Hours, showSeconds, isInRange, minSeconds, maxSeconds]
    );

    /**
     * The cell that stays in the Tab order: the active one of the first column that has it,
     * or the first enabled one. `undefined` when every cell is disabled
     */
    const tabStop = useMemo<PickerCell | undefined>(() => {
        let firstEnabled: PickerCell | undefined;

        for (const { column, cells } of pickerColumns) {
            for (const cellValue of cells) {
                if (isCellDisabled(column, cellValue)) {
                    continue;
                }

                firstEnabled ??= { column, cellValue };

                if (isCellActiveValue(column, cellValue, currentValue, displayPeriod, use12Hours)) {
                    return { column, cellValue };
                }
            }
        }

        return firstEnabled;
    }, [pickerColumns, currentValue, displayPeriod, use12Hours, isCellDisabled]);

    /** Columns container of the picker popover */
    const columnsRef = useElementRef<HTMLDivElement>();

    // Scrolls the columns to the active cells on mount and takes the focus when the picker opened from the keyboard
    const columnsMergedRef = useMergeRefs([columnsRef], (element) => {
        if (isNullish(element)) {
            return;
        }

        for (const column of Array.from(element.querySelectorAll<HTMLElement>(".bbr-time-picker__column"))) {
            const active = column.querySelector<HTMLElement>(".bbr-time-picker__cell.is-active");

            if (isNullish(active)) {
                continue;
            }

            column.scrollTop = active.offsetTop - (column.clientHeight - active.clientHeight) / 2;
        }

        if (focusPickerRef.current) {
            focusPickerRef.current = false;

            element.querySelector<HTMLButtonElement>(".bbr-time-picker__cell:not(:disabled)[tabindex='0']")?.focus();
        }
    });

    const { handleKeyDown: onCellKeyDown } = useKeyboardNavigation({
        containerRef: columnsRef,
        itemSelector: ".bbr-time-picker__cell:not(:disabled)",
        groupSelector: ".bbr-time-picker__column",
        orientation: "vertical"
    });

    const onInputChange = useCallback(
        (event: ChangeEvent<HTMLInputElement>) => {
            const raw = event.target.value;

            // Fully cleared text resets the value
            if (raw === "") {
                setText("");
                commit(undefined);
                return;
            }

            const isDeletion = raw.length < text.length;

            // Rebuild the masked text character by character
            let validated = "";
            let srcIdx = 0;

            while (validated.length < maskLength && srcIdx < raw.length) {
                const position = validated.length;

                // Separator positions: typed separator is consumed, otherwise auto-inserted
                if (isSeparatorPosition(position)) {
                    if (raw[srcIdx] === SEPARATOR) {
                        srcIdx++;
                    }

                    validated += SEPARATOR;
                    continue;
                }

                const char = raw.charAt(srcIdx);

                // Auto-prefix "0" when the typed digit exceeds the segment first digit cap
                // (e.g. "9" in hours becomes "09")
                const isFirstDigitOfSegment = position === 0 || position === 3 || position === 6;
                const firstDigitCap = position === 0 ? (use12Hours ? 1 : 2) : 5;

                if (isFirstDigitOfSegment && /^\d$/.test(char) && parseInt(char, 10) > firstDigitCap) {
                    validated += "0";
                    continue;
                }

                const validChar = validateCharAtPosition(char, position, validated, use12Hours);

                srcIdx++;

                if (validChar !== "") {
                    validated += validChar;
                }
            }

            // Auto-insert the trailing separator after a fully typed segment (not on deletion)
            if (!isDeletion && (validated.length === 2 || (showSeconds && validated.length === 5))) {
                validated += SEPARATOR;
            }

            setText(validated);

            const parsed = parseMaskedValue(validated, showSeconds, use12Hours, period);

            if (isNotNullish(parsed) && isInRange(parsed)) {
                commit(parsed);
            } else if (validated === "") {
                commit(undefined);
            }
        },
        [text, maskLength, showSeconds, use12Hours, period, isInRange, commit]
    );

    /** Step the segment under the caret up (1) or down (-1) with wrap-around. */
    const bumpSegment = useCallback(
        (delta: 1 | -1) => {
            const input = inputRef.current;
            const caret = isNullish(input) || isNullish(input.selectionStart) ? 0 : input.selectionStart;

            // Hours occupy [0,2), minutes [3,5), seconds [6,8); separators belong to the left segment
            const segment: TimeSegment = caret < 3 ? "hours" : caret < 6 || !showSeconds ? "minutes" : "seconds";

            const [start, end] = SEGMENT_RANGES[segment];

            // Prefer fully typed digits of the target segment, then the committed value, then defaults
            const source = parseMaskedValue(text, showSeconds, use12Hours, period) ?? currentValue;

            const readTypedSegment = (): number | undefined => {
                const raw = text.substring(start, end);

                return raw.length === 2 && /^\d+$/.test(raw) ? parseInt(raw, 10) : undefined;
            };

            const wrap = (segmentValue: number, bound: number): number => (segmentValue + delta + bound) % bound;

            let hours = isNotNullish(source) ? (use12Hours ? to12h(source.hours).hour12 : source.hours) : use12Hours ? 12 : 0;
            let minutes = source?.minutes ?? 0;
            let seconds = source?.seconds ?? 0;

            switch (segment) {
                case "hours": {
                    const base = readTypedSegment() ?? hours;
                    hours = use12Hours ? wrap(base - 1, 12) + 1 : wrap(base, 24);
                    break;
                }
                case "minutes": {
                    minutes = wrap(readTypedSegment() ?? minutes, 60);
                    break;
                }
                case "seconds": {
                    seconds = wrap(readTypedSegment() ?? seconds, 60);
                    break;
                }
            }

            const next: TimeValue = {
                hours: use12Hours ? from12h(hours, period) : hours,
                minutes,
                seconds: showSeconds ? seconds : undefined
            };

            // Wrap-around would leave the allowed min/max range — keep the current value
            if (!isInRange(next)) {
                return;
            }

            setText(formatMaskedValue(next, showSeconds, use12Hours));
            selectionRef.current = [start, end];
            commit(next);
        },
        [text, currentValue, showSeconds, use12Hours, period, isInRange, commit, inputRef]
    );

    /** Commit the typed text, or revert the display to the last committed value (Enter/blur). */
    const finalize = useCallback(() => {
        const parsed = parseMaskedValue(text, showSeconds, use12Hours, period);

        if (isNotNullish(parsed) && isInRange(parsed)) {
            setText(formatMaskedValue(parsed, showSeconds, use12Hours));

            // Enter and blur on an unchanged value are not a change
            if (!isSameTime(parsed, currentValue)) {
                commit(parsed);
            }

            return;
        }

        // Incomplete or out of range: fall back to the committed value
        setText(formatMaskedValue(currentValue, showSeconds, use12Hours));

        if (isNotNullish(currentValue)) {
            setPeriod(to12h(currentValue.hours).period);
        }
    }, [text, showSeconds, use12Hours, period, isInRange, commit, currentValue]);

    const onInputKeyDown = useCallback(
        (event: KeyboardEvent<HTMLInputElement>) => {
            if (!readonly && !disabled) {
                if (event.key === "ArrowUp" || event.key === "ArrowDown") {
                    event.preventDefault();

                    bumpSegment(event.key === "ArrowUp" ? 1 : -1);

                    return;
                }

                if (event.key === "Enter") {
                    finalize();
                }
            }

            onKeyDown?.(event);
        },
        [readonly, disabled, bumpSegment, finalize, onKeyDown]
    );

    const onInputBlur = useCallback(
        (event: FocusEvent<HTMLInputElement>) => {
            finalize();
            onBlur?.(event);
        },
        [finalize, onBlur]
    );

    const onPeriodToggle = useCallback(() => {
        if (readonly || disabled) {
            return;
        }

        const nextPeriod: TimePeriod = period === "AM" ? "PM" : "AM";

        // Flip the committed value only when the masked text is complete
        const parsed = parseMaskedValue(text, showSeconds, use12Hours, period);

        if (isNullish(parsed)) {
            // Nothing to check the range against: the period is remembered for the next digits
            setPeriod(nextPeriod);

            return;
        }

        const flipped: TimeValue = {
            ...parsed,
            hours: from12h(to12h(parsed.hours).hour12, nextPeriod)
        };

        // A flipped time outside the range is not taken: the period stays the one of the value
        if (!isInRange(flipped)) {
            return;
        }

        setPeriod(nextPeriod);
        setText(formatMaskedValue(flipped, showSeconds, use12Hours));
        commit(flipped);
    }, [readonly, disabled, period, text, showSeconds, use12Hours, isInRange, commit]);

    /**
     * Cut the value to the nearest bound of the allowed range, keeping its hour:
     * for an hour cell that crosses the range with other minutes
     */
    const clampIntoRange = useCallback(
        (candidate: TimeValue): TimeValue => {
            const seconds = toSeconds(candidate);

            const bound =
                isNotNullish(minSeconds) && seconds < minSeconds
                    ? minSeconds
                    : isNotNullish(maxSeconds) && seconds > maxSeconds
                      ? maxSeconds
                      : undefined;

            if (isNullish(bound)) {
                return candidate;
            }

            return {
                hours: candidate.hours,
                minutes: Math.floor(bound / 60) % 60,
                seconds: showSeconds ? bound % 60 : undefined
            };
        },
        [minSeconds, maxSeconds, showSeconds, toSeconds]
    );

    /** Select a picker column cell: hours / minutes / seconds / AM-PM. */
    const onCellSelect = useCallback(
        (column: PickerColumn, cellValue: number | TimePeriod) => {
            if (readonly || disabled) {
                return;
            }

            // No committed value yet: a period cell only remembers the period for the next selection
            if (isNullish(currentValue)) {
                if (column === "period") {
                    if (typeof cellValue === "string") {
                        setPeriod(cellValue);
                    }

                    return;
                }

                const candidate = buildCellCandidate(
                    column,
                    cellValue,
                    { hours: 0, minutes: 0, seconds: 0 },
                    period,
                    use12Hours,
                    showSeconds
                );

                // An enabled hour cell means its hour has minutes inside the range: the zero minutes are cut to the bound
                if (isNotNullish(candidate) && (isInRange(candidate) || column === "hours")) {
                    commit(isInRange(candidate) ? candidate : clampIntoRange(candidate));
                }

                return;
            }

            const candidate = buildCellCandidate(
                column,
                cellValue,
                currentValue,
                to12h(currentValue.hours).period,
                use12Hours,
                showSeconds
            );

            if (isNullish(candidate)) {
                return;
            }

            // An hour or a period cell keeps the minutes of the value: they are cut to the range when it has none of them
            const next = isInRange(candidate) ? candidate : isCellDisabled(column, cellValue) ? undefined : clampIntoRange(candidate);

            if (isNullish(next)) {
                return;
            }

            if (column === "period" && typeof cellValue === "string") {
                setPeriod(cellValue);
            }

            commit(next);
        },
        [readonly, disabled, currentValue, period, use12Hours, showSeconds, isInRange, isCellDisabled, clampIntoRange, commit]
    );

    /** Open/close the picker popover (guarded against readonly/disabled). */
    const onPickerToggle = useCallback(
        (next: boolean) => {
            if (readonly || disabled) {
                return;
            }

            setPickerVisible(next);
        },
        [readonly, disabled]
    );

    /** Close the picker and bring the focus back to the field: the panel leaves the DOM with the focus inside */
    const closePicker = useCallback(() => {
        setPickerVisible(false);
        inputRef.current?.focus();
    }, [inputRef]);

    const onPickerKeyDown = useCallback(
        (event: KeyboardEvent<HTMLInputElement>) => {
            if (event.key === "Escape") {
                closePicker();
            } else if (event.key === "Enter" || event.key === " " || event.key === "ArrowDown") {
                if (!readonly && !disabled) {
                    event.preventDefault();

                    focusPickerRef.current = true;
                    setPickerVisible(true);
                }
            }

            onKeyDown?.(event);
        },
        [readonly, disabled, closePicker, onKeyDown]
    );

    const onGridKeyDown = useCallback(
        (event: KeyboardEvent<HTMLDivElement>) => {
            if (event.key === "Escape" || event.key === "Tab") {
                // A Tab out of the panel would drop the focus together with the panel
                event.preventDefault();

                closePicker();

                return;
            }

            onCellKeyDown(event);
        },
        [closePicker, onCellKeyDown]
    );

    /** The panel is a portal: the field blurs when the focus goes into it, which is not a leave */
    const onPickerBlur = useCallback(
        (event: FocusEvent<HTMLInputElement>) => {
            if (pickerVisible && !(event.relatedTarget instanceof Element && event.relatedTarget.closest(".bbr-popover__panel"))) {
                setPickerVisible(false);
            }

            onBlur?.(event);
        },
        [pickerVisible, onBlur]
    );

    /** Keep the focus on the field when the click lands on a disabled cell or on the panel padding */
    const onPanelMouseDown = useCallback((event: ReactMouseEvent<HTMLDivElement>) => {
        if (!(event.target instanceof Element) || !event.target.closest("button:not(:disabled)")) {
            event.preventDefault();
        }
    }, []);

    const onClear = useCallback(() => {
        setText("");
        setPeriod("AM");
        commit(undefined);
    }, [commit]);

    const elClassName = useMemo(
        () =>
            getClassName([
                className,
                sizeClassName,
                getStyleClassName(style, validationState),
                rounded === true ? "is-rounded" : "",
                "input",
                variant === "picker" ? "bbr-time-picker__picker-input" : "bbr-time-picker__input"
            ]),
        [className, sizeClassName, style, validationState, rounded, variant]
    );

    const showClear = clearable && isNotNullish(currentValue) && !disabled && !readonly && !loading;
    const hasAddons = isNotNullish(addonLeft) || isNotNullish(addonRight);

    const inputContainerClassName = getClassName([
        "control",
        "bbr-time-picker__control",
        loading === true ? "is-loading" : "",
        showClear ? "has-icons-right" : "",
        use12Hours && variant === "input" ? "has-period" : "",
        hasAddons ? "is-expanded" : ""
    ]);

    const dataAttributes = mapDataAttributes(data);

    const fieldAriaAttributes = getFieldAriaAttributes(id, { hint, validationState });

    /** Read-only text of the picker trigger. */
    const pickerValue = formatMaskedValue(currentValue, showSeconds, use12Hours);
    const pickerDisplayValue = pickerValue === "" ? "" : use12Hours ? `${pickerValue} ${displayPeriod}` : pickerValue;

    /** Check if the cell matches the committed value. */
    const isCellActive = (column: PickerColumn, cellValue: number | TimePeriod): boolean =>
        isCellActiveValue(column, cellValue, currentValue, displayPeriod, use12Hours);

    const clearButton = showClear ? (
        <button
            type="button"
            onClick={onClear}
            title={clearTitle}
            aria-label={clearTitle}
            className={getClassName(["icon", "is-right", sizeClassName, "bbr-time-picker__clear"])}
        >
            <Icon name="x-lg" size={size} />
        </button>
    ) : null;

    const control =
        variant === "picker" ? (
            <Popover
                visible={pickerVisible}
                onToggle={onPickerToggle}
                position={PopoverPosition.Bottom}
                className={hasAddons ? "control is-expanded" : undefined}
            >
                <Popover.Trigger popupRole="listbox">
                    {(triggerAttributes) => (
                        <div
                            {...dataAttributes}

                            className={inputContainerClassName}
                        >
                            <input
                                {...fieldAriaAttributes}
                                {...triggerAttributes}

                                id={id}
                                readOnly
                                type="text"
                                title={title}
                                ref={mergedRef}
                                name={inputName}

                                pattern={pattern}
                                required={required}
                                disabled={disabled}
                                autoFocus={autoFocus}
                                inputMode={inputMode ?? "numeric"}
                                autoComplete={autoComplete ?? "off"}

                                onFocus={onFocus}
                                onKeyUp={onKeyUp}
                                onBlur={onPickerBlur}
                                className={elClassName}
                                value={pickerDisplayValue}
                                onKeyDown={onPickerKeyDown}
                                placeholder={placeholder ?? getMaskPlaceholder(showSeconds, use12Hours)}
                            />
                            {clearButton}
                        </div>
                    )}
                </Popover.Trigger>
                <Popover.Content className="bbr-time-picker__popover">
                    {/* eslint-disable-next-line jsx-a11y/no-static-element-interactions -- keeps the focus in the field: the panel is not a control of its own */}
                    <div
                        id={`${id}-panel`}
                        ref={columnsMergedRef}
                        onKeyDown={onGridKeyDown}
                        onMouseDown={onPanelMouseDown}
                        className="bbr-time-picker__columns"
                    >
                        {pickerColumns.map(({ column, cells, label }) => (
                            <div
                                key={column}

                                role="listbox"
                                aria-label={label}
                                className="bbr-time-picker__column"
                            >
                                {cells.map((cellValue) => {
                                    const active = isCellActive(column, cellValue);
                                    const cellDisabled = isCellDisabled(column, cellValue);
                                    const isTabStop = !cellDisabled && tabStop?.column === column && tabStop.cellValue === cellValue;
                                    const cellClassName = getClassName(["bbr-time-picker__cell", active ? "is-active" : ""]);

                                    return (
                                        <button
                                            key={String(cellValue)}

                                            type="button"
                                            role="option"
                                            aria-selected={active}
                                            disabled={cellDisabled}
                                            className={cellClassName}
                                            tabIndex={isTabStop ? 0 : -1}
                                            onClick={() => onCellSelect(column, cellValue)}
                                        >
                                            {typeof cellValue === "number" ? pad2(cellValue) : cellValue}
                                        </button>
                                    );
                                })}
                            </div>
                        ))}
                    </div>
                </Popover.Content>
            </Popover>
        ) : (
            <div
                {...dataAttributes}

                className={inputContainerClassName}
            >
                <input
                    {...fieldAriaAttributes}

                    id={id}
                    type="text"
                    value={text}
                    title={title}
                    ref={mergedRef}
                    name={inputName}

                    pattern={pattern}
                    required={required}
                    disabled={disabled}
                    readOnly={readonly}
                    autoFocus={autoFocus}
                    maxLength={maskLength}
                    inputMode={inputMode ?? "numeric"}
                    autoComplete={autoComplete ?? "off"}

                    onKeyUp={onKeyUp}
                    onFocus={onFocus}
                    onBlur={onInputBlur}
                    className={elClassName}
                    onChange={onInputChange}
                    onKeyDown={onInputKeyDown}
                    placeholder={placeholder ?? getMaskPlaceholder(showSeconds, use12Hours)}
                />
                {use12Hours ? (
                    <button
                        type="button"

                        onClick={onPeriodToggle}
                        title={periodToggleLabel}
                        aria-label={periodToggleLabel}
                        disabled={disabled || readonly}
                        className={getClassName(["bbr-time-picker__period", sizeClassName])}
                    >
                        {period}
                    </button>
                ) : null}
                {clearButton}
            </div>
        );

    return (
        <>
            {renderControlWithAddons(control, addonLeft, addonRight, size)}
            <InternalHint hint={hint} id={getFieldHintId(id)} validationState={validationState} />
        </>
    );
});

export default TimePickerField;
