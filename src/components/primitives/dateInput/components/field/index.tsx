import {
    type ChangeEvent,
    type FocusEvent,
    type KeyboardEvent,
    type MouseEvent,
    forwardRef,
    useCallback,
    useEffect,
    useMemo,
    useRef,
    useState
} from "react";

import { getClassName, isNotNullish, isNullish, startOfDay } from "@bodynarf/utils";

import { ElementSize } from "@bbr/types";
import { useElementRef, useMergeRefs } from "@bbr/hooks";
import { getFieldAriaAttributes, getFieldHintId, getSizeClassName, getStyleClassName, mapDataAttributes } from "@bbr/utils";
import InternalHint from "@bbr/internalComponent/hint";
import { renderControlWithAddons } from "@bbr/internalComponent/renderAddon";
import Popover, { PopoverPosition } from "@bbr/components/popover";
import Calendar from "@bbr/components/calendar";

import type { DateInputProps } from "../../types";
import { applyMask, formatDate, getFormatLength, getPlaceholder, hasForeignCharacters, parseDate, parseFormat } from "../../utils";

/** Props of the date input itself: everything of {@link DateInputProps} but the label, which the wrapper renders */
export type DateInputFieldProps = Omit<DateInputProps, "label"> & {
    /** Identifier of the input: the label and the hint refer to it */
    id: string;
};

/**
 * Date input with inline mask and calendar popover.
 * Text that is not an accepted date (incomplete, invalid or out of `minDate` / `maxDate` range)
 * is replaced with the last accepted value when the input loses focus
 */
const DateInputField = forwardRef<HTMLInputElement, DateInputFieldProps>(function DateInputField(props, ref) {
    const {
        defaultValue,
        onValueChange,
        validationState,
        name,
        value,
        style,
        size = ElementSize.Normal,
        readonly = false,
        disabled = false,
        rounded = false,
        loading = false,
        autoFocus = false,
        onBlur,
        onKeyDown,
        onKeyUp,
        onFocus,
        format = "dd.MM.yyyy",
        locale,
        minDate,
        maxDate,
        calendarConfig,
        id,
        required,
        autoComplete,
        pattern,
        inputMode,
        className,
        title,
        data,
        hint,
        addonLeft,
        addonRight
    } = props;

    // Controlled while the `value` prop is passed, even as `undefined`, like a native input
    const isControlled = "value" in props;

    const initialValue = isControlled ? value : defaultValue;

    const desc = useMemo(() => parseFormat(format), [format]);
    const maxLen = useMemo(() => getFormatLength(desc), [desc]);
    const placeholder = useMemo(() => getPlaceholder(desc), [desc]);

    const [innerValue, setInnerValue] = useState<Date | undefined>(defaultValue);
    const [text, setText] = useState<string>(isNullish(initialValue) ? "" : formatDate(initialValue, desc));
    const [calendarVisible, setCalendarVisible] = useState(false);
    const [calendarValue, setCalendarValue] = useState<Date | undefined>(initialValue);

    const inputRef = useElementRef<HTMLInputElement>();
    const mergedRef = useMergeRefs([ref, inputRef]);
    const acceptedValue = useRef<Date | undefined>(initialValue);

    // The calendar is about to open from the keyboard: the focus moves into it once it is mounted
    const focusCalendarRef = useRef(false);

    const showValue = useCallback(
        (date: Date | undefined) => {
            acceptedValue.current = date;
            setText(isNullish(date) ? "" : formatDate(date, desc));
            setCalendarValue(date);
        },
        [desc]
    );

    const commitValue = useCallback(
        (date: Date | undefined) => {
            acceptedValue.current = date;
            setCalendarValue(date);
            setInnerValue(date);

            onValueChange?.(date);
        },
        [onValueChange]
    );

    // Handed to the element inside the popover; works with a portal as well as with nested markup
    const calendarBodyRef = useMergeRefs<HTMLElement>([], (element) => {
        if (isNullish(element) || !focusCalendarRef.current) {
            return;
        }

        focusCalendarRef.current = false;

        // The selected day is the place to continue from; without one — the first day that can take the focus
        const selectedDay = element.querySelector<HTMLButtonElement>(".bbr-calendar__day[aria-selected='true']:not(:disabled)");
        const firstDay = element.querySelector<HTMLButtonElement>(".bbr-calendar__day:not(:disabled)");

        (selectedDay ?? firstDay)?.focus();
    });

    // A click on a part of the calendar that cannot take the focus (the weekday labels, the paddings,
    // a disabled day) must not take it from the field: the calendar would close before the click lands
    const onCalendarMouseDown = useCallback((event: MouseEvent<HTMLElement>) => {
        if (isNullish((event.target as HTMLElement).closest("button:not(:disabled)"))) {
            event.preventDefault();
        }
    }, []);

    const currentValue = useMemo(() => (isControlled ? value : innerValue), [isControlled, value, innerValue]);

    // The parent changed the value: it becomes the accepted one, the typed text included.
    // Dates are compared by time, so an equal new object does not reset the typed text
    const currentValueTime = useMemo(() => currentValue?.getTime(), [currentValue]);

    useEffect(() => {
        if (currentValueTime === acceptedValue.current?.getTime()) {
            return;
        }

        showValue(isNullish(currentValueTime) ? undefined : new Date(currentValueTime));
    }, [currentValueTime, showValue]);

    // External `defaultValue` changes reset the field that keeps its value itself
    const defaultValueTime = useMemo(() => defaultValue?.getTime(), [defaultValue]);

    useEffect(() => {
        if (isControlled || defaultValueTime === acceptedValue.current?.getTime()) {
            return;
        }

        const date = isNullish(defaultValueTime) ? undefined : new Date(defaultValueTime);

        setInnerValue(date);
        showValue(date);
    }, [isControlled, defaultValueTime, showValue]);

    const onInputChange = useCallback(
        (event: ChangeEvent<HTMLInputElement>) => {
            const raw = event.target.value;

            // Allow clearing
            if (raw === "") {
                setText("");
                commitValue(undefined);
                return;
            }

            // Dropped here, such characters would let the remaining digits make another date
            // (the pasted `2024-03-15` would turn into `20.02.4031`), so the text is not applied
            if (hasForeignCharacters(raw, desc)) {
                return;
            }

            const validated = applyMask(raw, desc);

            setText(validated);

            // Try parsing
            const parsed = parseDate(validated, desc);

            if (isNullish(parsed)) {
                if (validated === "") {
                    commitValue(undefined);
                } else {
                    setCalendarValue(undefined);
                }

                return;
            }

            // The bounds are inclusive by the day, as in the calendar
            if (isNotNullish(minDate) && parsed < startOfDay(minDate)) {
                return;
            }

            if (isNotNullish(maxDate) && parsed > startOfDay(maxDate)) {
                return;
            }

            commitValue(parsed);
        },
        [desc, commitValue, minDate, maxDate]
    );

    const onInputBlur = useCallback(
        (event: FocusEvent<HTMLInputElement>) => {
            const acceptedText = isNullish(acceptedValue.current) ? "" : formatDate(acceptedValue.current, desc);

            if (text !== acceptedText) {
                setText(acceptedText);
                setCalendarValue(acceptedValue.current);
            }

            // The calendar stays open while the focus moves inside it; it closes when the focus leaves the field
            if (calendarVisible && isNullish((event.relatedTarget as HTMLElement | null)?.closest(".bbr-popover__panel"))) {
                setCalendarVisible(false);
            }

            onBlur?.(event);
        },
        [desc, text, calendarVisible, onBlur]
    );

    const closeCalendar = useCallback(() => {
        setCalendarVisible(false);
        inputRef.current?.focus();
    }, [inputRef]);

    // The picked day gets into the field text at once: the commit alone does not touch the text, it is corrected on blur only
    const onCalendarChange = useCallback(
        (date?: Date) => {
            commitValue(date);
            setText(isNullish(date) ? "" : formatDate(date, desc));
            closeCalendar();
        },
        [commitValue, closeCalendar, desc]
    );

    const onInputKeyDown = useCallback(
        (event: KeyboardEvent<HTMLInputElement>) => {
            if (event.key === "Escape") {
                setCalendarVisible(false);
            } else if ((event.key === " " || event.key === "ArrowDown") && !disabled && !readonly) {
                // Space is not typed: the calendar opens and takes the focus
                event.preventDefault();

                focusCalendarRef.current = true;
                setCalendarVisible(true);
            }

            onKeyDown?.(event);
        },
        [disabled, readonly, onKeyDown]
    );

    const onCalendarKeyDown = useCallback(
        (event: KeyboardEvent<HTMLDivElement>) => {
            if (event.key === "Escape") {
                event.stopPropagation();

                closeCalendar();
            }
        },
        [closeCalendar]
    );

    const onInputClick = useCallback(() => {
        if (!disabled && !readonly) {
            setCalendarVisible(true);
        }
    }, [disabled, readonly]);

    const onCalendarToggle = useCallback(
        (visible: boolean) => {
            if (readonly || disabled) {
                return;
            }

            setCalendarVisible(visible);
        },
        [readonly, disabled]
    );

    const elClassName = getClassName([
        className,
        getSizeClassName(size, ElementSize.Normal),
        getStyleClassName(style, validationState),
        rounded ? "is-rounded" : "",
        "input",
        "bbr-date-input__input"
    ]);

    const hasAddons = isNotNullish(addonLeft) || isNotNullish(addonRight);

    const inputContainerClassName = getClassName(["control", loading ? "is-loading" : "", hasAddons ? "is-expanded" : ""]);

    const dataAttributes = isNullish(data) ? undefined : mapDataAttributes(data);

    const fieldAriaAttributes = getFieldAriaAttributes(id, { hint, validationState });

    return (
        <div className="bbr-date-input">
            {renderControlWithAddons(
                <Popover
                    visible={calendarVisible}
                    onToggle={onCalendarToggle}
                    position={PopoverPosition.Bottom}
                    className={hasAddons ? "control is-expanded" : undefined}
                >
                    <Popover.Trigger popupRole="dialog">
                        {(triggerAttributes) => (
                            <div className={inputContainerClassName}>
                                <input
                                    {...dataAttributes}
                                    {...fieldAriaAttributes}
                                    {...triggerAttributes}

                                    id={id}
                                    type="text"
                                    value={text}
                                    title={title}
                                    ref={mergedRef}
                                    name={name ?? id}

                                    pattern={pattern}
                                    maxLength={maxLen}
                                    required={required}
                                    disabled={disabled}
                                    readOnly={readonly}
                                    autoFocus={autoFocus}
                                    inputMode={inputMode ?? "numeric"}
                                    autoComplete={autoComplete ?? "off"}

                                    onFocus={onFocus}
                                    onKeyUp={onKeyUp}
                                    onBlur={onInputBlur}
                                    onClick={onInputClick}
                                    className={elClassName}
                                    onChange={onInputChange}
                                    placeholder={placeholder}
                                    onKeyDown={onInputKeyDown}
                                />
                            </div>
                        )}
                    </Popover.Trigger>
                    <Popover.Content className="bbr-date-input__calendar">
                        {/* eslint-disable-next-line jsx-a11y/no-static-element-interactions -- keeps the focus in the field: the panel is not a control of its own */}
                        <div ref={calendarBodyRef} onKeyDown={onCalendarKeyDown} onMouseDown={onCalendarMouseDown}>
                            <Calendar
                                key={calendarValue ? calendarValue.getTime() : "empty"}

                                {...calendarConfig}

                                size={size}
                                style={style}
                                locale={locale}
                                minDate={minDate}
                                maxDate={maxDate}
                                value={calendarValue}
                                onChange={onCalendarChange}
                            />
                        </div>
                    </Popover.Content>
                </Popover>,
                addonLeft,
                addonRight,
                size
            )}
            <InternalHint hint={hint} id={getFieldHintId(id)} validationState={validationState} />
        </div>
    );
});

export default DateInputField;
