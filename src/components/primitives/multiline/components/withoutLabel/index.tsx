import { ChangeEvent, FC, useCallback } from "react";

import { emptyFn, generateGuid, getClassName, isNotNullish } from "@bodynarf/utils";

import { ElementSize } from "@bbr/types";
import { getSizeClassName, getStyleClassName, mapDataAttributes, renderControlWithAddons } from "@bbr/utils";
import InternalHint from "@bbr/internalComponent/hint";

import { MultilineProps } from "../..";

/** Multiline textual input component without describing label*/
const MultilineWithoutLabel: FC<MultilineProps> = ({
    defaultValue, onValueChange = emptyFn, value, validationState,
    name = generateGuid(),
    size = ElementSize.Normal, style,
    placeholder,
    readonly = false, disabled = false,
    loading = false, fixed = false, autoFocus = false,
    rows,
    onBlur,
    onKeyDown,
    onKeyUp,

    className, title, data,
    hint,
    addonLeft, addonRight,
}) => {
    const onChange = useCallback(
        (event: ChangeEvent<HTMLTextAreaElement>) => onValueChange(event.target.value),
        [onValueChange]
    );

    const isControlled = isNotNullish(value);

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

    return (
        <div
            className="bbr-field field"
        >
            {renderControlWithAddons(
                <div className={inputContainerClassName}>
                    <textarea
                        {...dataAttributes}

                        id={name}
                        name={name}
                        rows={rows}
                        title={title}
                        onBlur={onBlur}
                        onKeyUp={onKeyUp}
                        disabled={disabled}
                        onChange={onChange}
                        readOnly={readonly}

                        autoFocus={autoFocus}
                        onKeyDown={onKeyDown}
                        className={elClassName}
                        placeholder={placeholder}
                        value={isNotNullish(value) ? value : undefined}
                        defaultValue={isControlled ? undefined : defaultValue}
                    />
                </div>,
                addonLeft,
                addonRight
            )}
            <InternalHint
                hint={hint}
                validationState={validationState}
            />
        </div>
    );
};

export default MultilineWithoutLabel;
