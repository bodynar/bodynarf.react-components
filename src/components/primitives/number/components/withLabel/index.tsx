import { ChangeEvent, FocusEvent, forwardRef, useCallback } from "react";

import { emptyFn, getClassName, isNotNullish, isStringEmpty } from "@bodynarf/utils";

import { ElementSize, LabeledElement } from "@bbr/types";
import { useControllableState, useStableId } from "@bbr/hooks";
import { getFieldAriaAttributes, getFieldHintId, getSizeClassName, getStyleClassName, mapDataAttributes, renderControlWithAddons } from "@bbr/utils";
import ComponentWithLabel from "@bbr/internalComponent/componentWithLabel";
import InternalHint from "@bbr/internalComponent/hint";

import { NumberProps } from "../..";

/** Number component with label */
const NumberWithLabel = forwardRef<HTMLInputElement, Omit<NumberProps, "label"> & LabeledElement>(({
    onValueChange = emptyFn, defaultValue, value, validationState,
    name, id, required,
    label, placeholder,
    size = ElementSize.Normal, style, rounded = false, loading = false,
    readonly = false, disabled = false, autoFocus = false,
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

        const inputContainerClassName = getClassName([
            "control",
            loading ? "is-loading" : "",
            hasAddons ? "is-expanded" : "",
        ]);

        const dataAttributes = mapDataAttributes(data);
        const fieldAriaAttributes = getFieldAriaAttributes(elementId, { hint, validationState });

        return (
            <ComponentWithLabel
                size={size}
                label={label}
                id={elementId}
            >
                {renderControlWithAddons(
                    <div className={inputContainerClassName}>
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
            </ComponentWithLabel>
        );
    });

NumberWithLabel.displayName = "NumberWithLabel";

export default NumberWithLabel;
