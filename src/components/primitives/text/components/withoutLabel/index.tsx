import { ChangeEvent, forwardRef, useCallback } from "react";

import { emptyFn, getClassName, isNotNullish } from "@bodynarf/utils";

import { ElementSize } from "@bbr/types";
import { useControllableState, useStableId } from "@bbr/hooks";
import { getFieldAriaAttributes, getFieldHintId, getSizeClassName, getStyleClassName, mapDataAttributes, renderControlWithAddons } from "@bbr/utils";
import InternalHint from "@bbr/internalComponent/hint";

import { TextProps } from "../..";

/** Textual input without describing label */
const TextWithoutLabel = forwardRef<HTMLInputElement, TextProps>(({
    onValueChange = emptyFn, defaultValue, value, validationState,
    readonly = false, disabled = false,
    name, id, required,
    size = ElementSize.Normal, style,
    rounded = false, loading = false, autoFocus = false,
    placeholder,
    autoComplete, pattern, inputMode,
    onBlur, onFocus,
    onKeyDown, onKeyUp,

    className, title, data,
    hint,
    addonLeft, addonRight,
}, ref) => {
    const elementId = useStableId(id);
    const inputName = name ?? elementId;

    const [shownValue, setValue] = useControllableState<string>({ value, defaultValue, onValueChange });

    const onChange = useCallback(
        (event: ChangeEvent<HTMLInputElement>) => setValue(event.target.value),
        [setValue]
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
                        type="text"
                        title={title}
                        id={elementId}
                        onBlur={onBlur}
                        name={inputName}
                        onKeyUp={onKeyUp}
                        onFocus={onFocus}
                        pattern={pattern}
                        readOnly={readonly}
                        required={required}
                        disabled={disabled}
                        onChange={onChange}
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

TextWithoutLabel.displayName = "TextWithoutLabel";

export default TextWithoutLabel;
