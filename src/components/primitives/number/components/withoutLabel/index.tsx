import { ChangeEvent, FocusEvent, forwardRef, useCallback } from "react";

import { emptyFn, getClassName, isNotNullish, isStringEmpty } from "@bodynarf/utils";

import { ElementSize } from "@bbr/types";
import { useControllableState, useStableId } from "@bbr/hooks";
import { getFieldAriaAttributes, getFieldHintId, getSizeClassName, getStyleClassName, mapDataAttributes, renderControlWithAddons } from "@bbr/utils";
import InternalHint from "@bbr/internalComponent/hint";

import { NumberProps } from "../..";

/** Number component without label */
const NumberWithoutLabel = forwardRef<HTMLInputElement, NumberProps>(({
    onValueChange = emptyFn, defaultValue, value, validationState,
    name, id, required,
    size, style,
    readonly = false, disabled = false, autoFocus = false,
    rounded = false, loading = false,
    placeholder,
    autoComplete, pattern, inputMode,
    onBlur, onFocus,
    onKeyDown, onKeyUp,
    step = 1,
    resetToDefaultOnBlur = false,

    className, title, data,
    hint,
    addonLeft, addonRight,
}, ref) => {
    const elementId = useStableId(id);
    const inputName = name ?? elementId;

    const [shownValue, setValue] = useControllableState<number | undefined>({ value, defaultValue, onValueChange });

    const onChange = useCallback(
        (event: ChangeEvent<HTMLInputElement>) =>
            setValue(isStringEmpty(event.target.value) ? undefined : +event.target.value),
        [setValue]
    );

    const onInputBlur = useCallback(
        (event: FocusEvent<HTMLInputElement>) => {
            if (resetToDefaultOnBlur && isStringEmpty(event.target.value)) {
                setValue(defaultValue ?? 0);
            }

            onBlur?.(event);
        },
        [resetToDefaultOnBlur, defaultValue, setValue, onBlur]
    );

    const elClassName = getClassName([
        className,
        getSizeClassName(size, ElementSize.Normal),
        rounded ? "is-rounded" : "",
        getStyleClassName(style, validationState),
        "input",
    ]);

    const hasAddons = isNotNullish(addonLeft) || isNotNullish(addonRight);

    const containerClassName = getClassName([
        "control",
        "bbr-input",
        loading ? "is-loading" : "",
        hasAddons ? "is-expanded" : "",
    ]);

    const dataAttributes = mapDataAttributes(data);
    const fieldAriaAttributes = getFieldAriaAttributes(elementId, { hint, validationState });

    return (
        <div
            className="bbr-field field"
        >
            {renderControlWithAddons(
                <div className={containerClassName}>
                    <input
                        {...dataAttributes}
                        {...fieldAriaAttributes}

                        ref={ref}
                        step={step}
                        title={title}
                        type="number"
                        id={elementId}
                        name={inputName}
                        onKeyUp={onKeyUp}
                        onFocus={onFocus}
                        pattern={pattern}
                        onChange={onChange}
                        readOnly={readonly}
                        required={required}
                        disabled={disabled}
                        onBlur={onInputBlur}
                        onKeyDown={onKeyDown}
                        inputMode={inputMode}
                        autoFocus={autoFocus}
                        className={elClassName}
                        value={shownValue ?? ""}
                        placeholder={placeholder}
                        autoComplete={autoComplete}
                    />
                </div>,
                addonLeft,
                addonRight
            )}
            <InternalHint
                hint={hint}
                id={getFieldHintId(elementId)}
                validationState={validationState}
            />
        </div>
    );
});

NumberWithoutLabel.displayName = "NumberWithoutLabel";

export default NumberWithoutLabel;
