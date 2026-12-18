import { type ChangeEvent, type FocusEvent, forwardRef, useCallback } from "react";

import { emptyFn, getClassName, isNotNullish, isStringEmpty } from "@bodynarf/utils";

import { ElementSize } from "@bbr/types";
import { useControllableState } from "@bbr/hooks";
import { getFieldAriaAttributes, getFieldHintId, getSizeClassName, getStyleClassName, mapDataAttributes } from "@bbr/utils";
import InternalHint from "@bbr/internalComponent/hint";
import { renderControlWithAddons } from "@bbr/internalComponent/renderAddon";

import type { NumberProps } from "../../types";

/** Props of the number field: everything of {@link NumberProps} but the label, which the router renders */
export type NumberFieldProps = Omit<NumberProps, "label"> & {
    /** Identifier of the input: the label and the hint refer to it */
    id: string;
};

/** Number input: the `<input>` with its addons and messages */
const NumberField = forwardRef<HTMLInputElement, NumberFieldProps>(
    (
        {
            onValueChange = emptyFn,
            defaultValue,
            value,
            validationState,
            name,
            id,
            required,
            placeholder,
            size = ElementSize.Normal,
            style,
            rounded = false,
            loading = false,
            readonly = false,
            disabled = false,
            autoFocus = false,
            autoComplete,
            pattern,
            inputMode,
            onBlur,
            onFocus,
            onKeyDown,
            onKeyUp,
            step = 1,
            resetToDefaultOnBlur = false,

            className,
            title,
            data,
            hint,
            addonLeft,
            addonRight
        },
        ref
    ) => {
        const inputName = name ?? id;

        const [shownValue, setValue] = useControllableState<number | undefined>({ value, defaultValue, onValueChange });

        const onChange = useCallback(
            (event: ChangeEvent<HTMLInputElement>) => setValue(isStringEmpty(event.target.value) ? undefined : +event.target.value),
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
            "input"
        ]);

        const inputContainerClassName = getClassName([
            "control",
            loading ? "is-loading" : "",
            isNotNullish(addonLeft) || isNotNullish(addonRight) ? "is-expanded" : ""
        ]);

        const dataAttributes = mapDataAttributes(data);
        const fieldAriaAttributes = getFieldAriaAttributes(id, { hint, validationState });

        return (
            <>
                {renderControlWithAddons(
                    <div className={inputContainerClassName}>
                        <input
                            {...dataAttributes}
                            {...fieldAriaAttributes}

                            id={id}
                            ref={ref}
                            step={step}
                            title={title}
                            type="number"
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
                <InternalHint hint={hint} id={getFieldHintId(id)} validationState={validationState} />
            </>
        );
    }
);

NumberField.displayName = "NumberField";

export default NumberField;
