import {
    ChangeEvent, FC, FocusEvent, KeyboardEvent, useCallback,
    useEffect, useMemo, useRef, useState,
} from "react";

import { emptyFn, generateGuid, getClassName, isNotNullish, isNullish, startOfDay } from "@bodynarf/utils";

import { ElementSize, LabeledElement } from "@bbr/types";
import { getSizeClassName, getStyleClassName, mapDataAttributes, renderControlWithAddons } from "@bbr/utils";
import ComponentWithLabel from "@bbr/internalComponent/componentWithLabel";
import InternalHint from "@bbr/internalComponent/hint";
import Popover, { PopoverPosition } from "@bbr/components/popover";
import Calendar from "@bbr/components/calendar";

import { DateInputProps } from "..";
import { applyMask, formatDate, getFormatLength, getPlaceholder, hasForeignCharacters, parseDate, parseFormat } from "../utils";

import "./style.scss";

/**
 * Date input with inline mask and calendar popover.
 * Text that is not an accepted date (incomplete, invalid or out of `minDate` / `maxDate` range)
 * is replaced with the last accepted value when the input loses focus.
 */
const DateInput: FC<
    Omit<DateInputProps, "label"> & Partial<LabeledElement>
> = ({
    defaultValue, onValueChange = emptyFn, validationState,
    name = generateGuid(),
    style, size = ElementSize.Normal,
    readonly = false, disabled = false,
    rounded = false, loading = false, autoFocus = false,
    label,
    onBlur,
    onKeyDown,
    onKeyUp,
    format = "dd.MM.yyyy",
    locale,
    minDate, maxDate,
    calendarConfig,

    className, title, data,
    hint,
    addonLeft, addonRight,
}) => {
        // Equal dates are compared by time, so a new object with the same date does not reset the typed text
        const defaultValueTime = defaultValue?.getTime();

        const desc = useMemo(() => parseFormat(format), [format]);
        const maxLen = useMemo(() => getFormatLength(desc), [desc]);
        const placeholder = useMemo(() => getPlaceholder(desc), [desc]);

        const [text, setText] = useState<string>(
            defaultValue ? formatDate(defaultValue, desc) : ""
        );
        const [calendarVisible, setCalendarVisible] = useState(false);
        const [calendarValue, setCalendarValue] = useState<Date | undefined>(defaultValue);

        const inputRef = useRef<HTMLInputElement>(null);
        const acceptedValue = useRef<Date | undefined>(defaultValue);

        const notifyChange = useCallback(
            (date: Date | undefined) => {
                acceptedValue.current = date;
                setCalendarValue(date);
                onValueChange(date);
            },
            [onValueChange],
        );

        const onInputChange = useCallback(
            (event: ChangeEvent<HTMLInputElement>) => {
                const raw = event.target.value;

                // Allow clearing
                if (raw === "") {
                    setText("");
                    notifyChange(undefined);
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
                        notifyChange(undefined);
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

                acceptedValue.current = parsed;
                setCalendarValue(parsed);
                onValueChange(parsed);
            },
            [desc, notifyChange, minDate, maxDate, onValueChange],
        );

        const onInputBlur = useCallback(
            (event: FocusEvent<HTMLInputElement>) => {
                const acceptedText = isNullish(acceptedValue.current)
                    ? ""
                    : formatDate(acceptedValue.current, desc);

                if (text !== acceptedText) {
                    setText(acceptedText);
                    setCalendarValue(acceptedValue.current);
                }

                onBlur?.(event);
            },
            [desc, text, onBlur],
        );

        const onCalendarChange = useCallback(
            (date?: Date) => {
                if (date) {
                    setText(formatDate(date, desc));
                    notifyChange(date);
                } else {
                    setText("");
                    notifyChange(undefined);
                }

                setCalendarVisible(false);
            },
            [desc, notifyChange],
        );

        const onInputKeyDown = useCallback(
            (event: KeyboardEvent<HTMLInputElement>) => {
                if (event.key === "Escape") {
                    setCalendarVisible(false);
                }

                onKeyDown?.(event);
            },
            [onKeyDown],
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
            [readonly, disabled],
        );

        // Sync external defaultValue changes
        useEffect(() => {
            if (isNullish(defaultValueTime)) {
                acceptedValue.current = undefined;
                setText("");
                setCalendarValue(undefined);

                return;
            }

            const date = new Date(defaultValueTime);

            acceptedValue.current = date;
            setText(formatDate(date, desc));
            setCalendarValue(date);
        }, [defaultValueTime, desc]);

        const elClassName = getClassName([
            className,
            getSizeClassName(size, ElementSize.Normal),
            getStyleClassName(style, validationState),
            rounded ? "is-rounded" : "",
            "input",
            "bbr-date-input__input",
        ]);

        const hasAddons = isNotNullish(addonLeft) || isNotNullish(addonRight);

        const inputContainerClassName = getClassName([
            "control",
            loading ? "is-loading" : "",
            hasAddons ? "is-expanded" : "",
        ]);

        const dataAttributes = isNullish(data)
            ? undefined
            : mapDataAttributes(data);

        const inputElement = (
            <div className="bbr-date-input">
                {renderControlWithAddons(
                    <Popover
                        visible={calendarVisible}
                        onToggle={onCalendarToggle}
                        position={PopoverPosition.Bottom}
                        className={hasAddons ? "control is-expanded" : undefined}
                    >
                        <Popover.Trigger>
                            <div className={inputContainerClassName}>
                                <input
                                    {...dataAttributes}

                                    id={name}
                                    type="text"
                                    name={name}
                                    value={text}
                                    title={title}
                                    ref={inputRef}
                                    onKeyUp={onKeyUp}
                                    maxLength={maxLen}
                                    autoComplete="off"
                                    inputMode="numeric"
                                    readOnly={readonly}
                                    disabled={disabled}
                                    onBlur={onInputBlur}
                                    autoFocus={autoFocus}
                                    onClick={onInputClick}
                                    className={elClassName}
                                    onChange={onInputChange}
                                    placeholder={placeholder}
                                    onKeyDown={onInputKeyDown}
                                />
                            </div>
                        </Popover.Trigger>
                        <Popover.Content className="bbr-date-input__calendar">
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
                        </Popover.Content>
                    </Popover>,
                    addonLeft,
                    addonRight
                )}
                <InternalHint
                    hint={hint}
                    validationState={validationState}
                />
            </div>
        );

        if (label) {
            return (
                <ComponentWithLabel
                    id={name}
                    size={size}
                    label={label}
                >
                    {inputElement}
                </ComponentWithLabel>
            );
        }

        return inputElement;
    };

export default DateInput;
