import { ChangeEvent, forwardRef, useCallback } from "react";

import { emptyFn, getClassName, isNotNullish } from "@bodynarf/utils";

import { ElementSize } from "@bbr/types";
import { useControllableState, useStableId } from "@bbr/hooks";
import { getFieldAriaAttributes, getFieldHintId, getSizeClassName, getStyleClassName, mapDataAttributes, renderControlWithAddons } from "@bbr/utils";
import InternalHint from "@bbr/internalComponent/hint";

import { MultilineProps } from "../..";

/** Multiline textual input component without describing label*/
const MultilineWithoutLabel = forwardRef<HTMLTextAreaElement, MultilineProps>(({
    defaultValue, onValueChange = emptyFn, value, validationState,
    name, id, required,
    size = ElementSize.Normal, style,
    placeholder,
    readonly = false, disabled = false,
    loading = false, fixed = false, autoFocus = false,
    rows,
    autoComplete, inputMode,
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
        (event: ChangeEvent<HTMLTextAreaElement>) => setValue(event.target.value),
        [setValue]
    );

    const elClassName = getClassName([
        className,
        getSizeClassName(size, ElementSize.Normal),
        getStyleClassName(style, validationState),
        "textarea",
        fixed ? "has-fixed-size" : "",
    ]);

    const hasAddons = isNotNullish(addonLeft) || isNotNullish(addonRight);

    const inputContainerClassName = getClassName([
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
                <div className={inputContainerClassName}>
                    <textarea
                        {...dataAttributes}
                        {...fieldAriaAttributes}

                        ref={ref}
                        rows={rows}
                        title={title}
                        id={elementId}
                        onBlur={onBlur}
                        name={inputName}
                        onKeyUp={onKeyUp}
                        onFocus={onFocus}
                        disabled={disabled}
                        onChange={onChange}
                        required={required}
                        readOnly={readonly}
                        autoFocus={autoFocus}
                        onKeyDown={onKeyDown}
                        inputMode={inputMode}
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

MultilineWithoutLabel.displayName = "MultilineWithoutLabel";

export default MultilineWithoutLabel;
