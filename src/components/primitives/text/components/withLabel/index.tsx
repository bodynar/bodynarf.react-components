import { ChangeEvent, forwardRef, useCallback } from "react";

import { emptyFn, getClassName, isNotNullish } from "@bodynarf/utils";

import { ElementSize } from "@bbr/types";
import { useControllableState, useStableId } from "@bbr/hooks";
import { getFieldAriaAttributes, getFieldHintId, getSizeClassName, getStyleClassName, mapDataAttributes, renderControlWithAddons } from "@bbr/utils";
import InternalHint from "@bbr/internalComponent/hint";
import ComponentWithLabel from "@bbr/internalComponent/componentWithLabel";

import { TextProps } from "../..";

type TextWithLabelProps =
    & Omit<TextProps, "label">
    & Required<Pick<TextProps, "label">>;

/** Textual input with describing label */
const TextWithLabel = forwardRef<HTMLInputElement, TextWithLabelProps>(({
    onValueChange = emptyFn, readonly, disabled, defaultValue, value, validationState,
    name, id, required,
    size = ElementSize.Normal, style,
    rounded = false, loading = false, autoFocus = false,
    label, placeholder,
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
        </ComponentWithLabel>
    );
});

TextWithLabel.displayName = "TextWithLabel";

export default TextWithLabel;
