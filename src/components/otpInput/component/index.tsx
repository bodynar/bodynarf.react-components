import {
    type ChangeEvent,
    type ClipboardEvent,
    type FocusEvent,
    type ForwardRefExoticComponent,
    type KeyboardEvent,
    type RefAttributes,
    forwardRef,
    useCallback,
    useEffect,
    useMemo,
    useRef
} from "react";

import { getClassName, isNullish } from "@bodynarf/utils";

import { ElementColor, ElementSize } from "@bbr/types";
import { useControllableState, useMergeRefs, useStableId } from "@bbr/hooks";
import {
    getFieldAriaAttributes,
    getFieldColor,
    getFieldHintId,
    getSizeClassName,
    hasValidationMessages,
    mapDataAttributes
} from "@bbr/utils";
import InternalHint from "@bbr/internalComponent/hint";

import "../../../styles/tokens.scss";
import "./style.scss";

import type { OtpInputProps } from "../types";

/** Default accessible name of a cell */
const getDefaultCellLabel = (index: number, length: number): string => `Character ${index + 1} of ${length}`;

/**
 * Index of the cell a typed or pasted character is written into: the focused one, or the first empty one when the cells
 * before it are empty. The value is a plain string and the cells show it from the first one: the character lands there in the end anyway
 */
const getWriteStart = (chars: ReadonlyArray<string>, index: number): number => {
    const firstEmpty = chars.indexOf("");

    return firstEmpty === -1 || index < firstEmpty ? index : firstEmpty;
};

// The type of the constant is written out on purpose: without it the declaration of the package expands the props and loses their JSDoc
/**
 * One-time password / PIN input — a row of single-character cells.
 * `ref` points at the `<input>` element of the first cell
 */
const OtpInput: ForwardRefExoticComponent<OtpInputProps & RefAttributes<HTMLInputElement>> = forwardRef<HTMLInputElement, OtpInputProps>(
    (
        {
            length = 6,
            value,
            defaultValue,
            onChange,
            type = "text",
            numbersOnly = true,
            autoFocus = false,
            disabled = false,
            // eslint-disable-next-line @typescript-eslint/no-deprecated -- a deprecated prop stays supported until it is removed
            color = ElementColor.Default,
            style,
            size = ElementSize.Normal,
            name,
            id,
            label,
            ariaLabel,
            required,
            getCellLabel = getDefaultCellLabel,
            hint,
            validationState,
            onFocus,
            onBlur,

            className,
            title,
            data
        },
        ref
    ) => {
        const elementId = useStableId(id);

        const inputsRef = useRef<(HTMLInputElement | null)[]>([]);

        // The forwarded ref and the first cell share one ref callback
        const firstCellRef = useMergeRefs([ref], (element) => {
            inputsRef.current[0] = element;
        });

        const [shownValue, setValue] = useControllableState<string>({ value, defaultValue, onValueChange: onChange });

        // One cell holds one character, not one half of a character outside the basic multilingual plane
        const chars = useMemo(() => Array.from({ length }, (_, i) => Array.from(shownValue ?? "")[i] ?? ""), [length, shownValue]);

        const focusCell = useCallback(
            (index: number) => {
                const el = inputsRef.current[Math.max(0, Math.min(index, length - 1))];
                el?.focus();
            },
            [length]
        );

        // The focus moving between the cells stays inside the field, so it is not a blur of it
        const onGroupBlur = useCallback(
            (event: FocusEvent<HTMLDivElement>) => {
                if (!event.currentTarget.contains(event.relatedTarget)) {
                    onBlur?.(event);
                }
            },
            [onBlur]
        );

        const updateValue = useCallback(
            (nextChars: string[]) => {
                setValue(nextChars.join(""));
            },
            [setValue]
        );

        const handleChange = useCallback(
            (index: number, e: ChangeEvent<HTMLInputElement>) => {
                const target = e.target;
                const symbols = Array.from(target.value);

                if (numbersOnly && symbols.length > 0 && symbols.some((symbol) => !/^\d$/.test(symbol))) {
                    return;
                }

                // The character is taken at the caret: a new one can be typed in front of the one already in the cell
                const caret = target.selectionStart ?? target.value.length;
                const charIndex = symbols.length <= 1 ? 0 : Array.from(target.value.slice(0, caret)).length - 1;
                const char = symbols[Math.max(0, Math.min(charIndex, symbols.length - 1))] ?? "";

                const start = getWriteStart(chars, index);
                const next = [...chars];
                next[start] = char;
                updateValue(next);

                if (char !== "" && start < length - 1) {
                    focusCell(start + 1);
                }
            },
            [length, chars, numbersOnly, updateValue, focusCell]
        );

        const handleKeyDown = useCallback(
            (index: number, e: KeyboardEvent<HTMLInputElement>) => {
                if (e.key === "Backspace") {
                    if (chars[index] !== "") {
                        const next = [...chars];
                        next[index] = "";
                        updateValue(next);
                    } else if (index > 0) {
                        const next = [...chars];
                        next[index - 1] = "";
                        updateValue(next);
                        focusCell(index - 1);
                    }
                    e.preventDefault();
                } else if (e.key === "ArrowLeft") {
                    focusCell(index - 1);
                } else if (e.key === "ArrowRight") {
                    focusCell(index + 1);
                }
            },
            [chars, updateValue, focusCell]
        );

        const handlePaste = useCallback(
            (index: number, e: ClipboardEvent<HTMLInputElement>) => {
                e.preventDefault();
                const pasted = e.clipboardData.getData("text");
                const start = getWriteStart(chars, index);

                // Separators of a formatted code (`AB-CD`, `123 456`) are not characters of it
                const filtered = Array.from(numbersOnly ? pasted.replace(/\D/g, "") : pasted.replace(/\s/g, "")).slice(0, length - start);
                if (filtered.length === 0) {
                    return;
                }

                const next = [...chars];

                for (const [i, char] of filtered.entries()) {
                    if (start + i < length) {
                        next[start + i] = char;
                    }
                }

                updateValue(next);
                focusCell(Math.min(start + filtered.length, length - 1));
            },
            [length, chars, numbersOnly, updateValue, focusCell]
        );

        // Auto-focus first cell
        useEffect(() => {
            if (autoFocus) {
                inputsRef.current[0]?.focus();
            }
        }, [autoFocus]);

        const dataAttributes = mapDataAttributes(data);
        const fieldAriaAttributes = getFieldAriaAttributes(elementId, { hint, validationState });

        const effectiveColor = style ?? color;

        // A validation state colors the cells red or green instead of the `style` color
        const shownColor = getFieldColor(undefined, validationState) ?? effectiveColor;

        const colorClass =
            shownColor !== ElementColor.Default && !isNullish(shownColor)
                ? `bbr-otp-input--color-${shownColor} bbr-otp--color-${shownColor}`
                : "";

        const elClassName = getClassName([
            "bbr-otp-input",
            // The classes with the old root `bbr-otp` are kept for the styles of the application; they are removed in the next major version
            "bbr-otp",
            getSizeClassName(size, ElementSize.Normal),
            colorClass,
            disabled ? "bbr-otp-input--disabled bbr-otp--disabled" : "",
            className
        ]);

        const labelId = `${elementId}-label`;
        const hasMessages = !isNullish(hint) || hasValidationMessages(validationState);

        const group = (
            <div
                {...dataAttributes}
                {...fieldAriaAttributes}

                role="group"
                title={title}
                id={elementId}
                className={elClassName}

                aria-label={ariaLabel}
                aria-required={required || undefined}
                aria-labelledby={label ? labelId : undefined}

                onFocus={onFocus}
                onBlur={onGroupBlur}
            >
                {name ? (
                    // The field value as a whole, for a native form; the cells share no common value
                    <input readOnly name={name} type="hidden" disabled={disabled} value={shownValue ?? ""} />
                ) : null}
                {chars.map((char, index) => (
                    <input
                        key={index} // eslint-disable-line react/no-array-index-key

                        type={type}
                        value={char}
                        maxLength={2}
                        disabled={disabled}
                        required={required}
                        id={`${elementId}-${index}`}
                        autoComplete="one-time-code"
                        onPaste={(e) => handlePaste(index, e)}
                        onChange={(e) => handleChange(index, e)}
                        aria-label={getCellLabel(index, length)}
                        onKeyDown={(e) => handleKeyDown(index, e)}
                        inputMode={numbersOnly ? "numeric" : "text"}
                        pattern={numbersOnly ? "[0-9]*" : undefined}
                        className="input bbr-otp-input__cell bbr-otp__cell"
                        onFocus={(e) => {
                            if (type !== "password") {
                                e.target.select();
                            }
                        }}
                        ref={
                            index === 0
                                ? firstCellRef
                                : (el) => {
                                      inputsRef.current[index] = el;
                                  }
                        }
                    />
                ))}
            </div>
        );

        // Without a label and without messages the group is the root, as it is in the simplest usage
        if (isNullish(label) && !hasMessages) {
            return group;
        }

        return (
            <div className="bbr-field bbr-input field">
                {isNullish(label) ? null : (
                    <label id={labelId} className="label" htmlFor={`${elementId}-0`}>
                        {label}
                    </label>
                )}
                {group}
                <InternalHint hint={hint} id={getFieldHintId(elementId)} validationState={validationState} />
            </div>
        );
    }
);

OtpInput.displayName = "OtpInput";

export default OtpInput;
