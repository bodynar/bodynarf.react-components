import { ChangeEvent, FC, useCallback } from "react";

import { emptyFn, generateGuid, getClassName, isNotNullish } from "@bodynarf/utils";

import { ElementSize } from "@bbr/types";
import { getSizeClassName, getStyleClassName, mapDataAttributes, renderControlWithAddons } from "@bbr/utils";
import InternalHint from "@bbr/internalComponent/hint";
import ComponentWithLabel from "@bbr/internalComponent/componentWithLabel";

import { TextProps } from "../..";

type TextWithLabelProps =
    & Omit<TextProps, "label">
    & Required<Pick<TextProps, "label">>;

/** Textual input with describing label */
const TextWithLabel: FC<TextWithLabelProps> = ({
    onValueChange = emptyFn, readonly, disabled, defaultValue, value, validationState,
    name = generateGuid(),
    size = ElementSize.Normal, style,
    rounded = false, loading = false, autoFocus = false,
    label, placeholder,
    onBlur,
    onKeyDown,
    onKeyUp,

    className, title, data,
    hint,
    addonLeft, addonRight,
}) => {
    const onChange = useCallback(
        (event: ChangeEvent<HTMLInputElement>) => onValueChange(event.target.value),
        [onValueChange]
    );

    const isControlled = isNotNullish(value);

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

    return (
        <ComponentWithLabel
            id={name}
            size={size}
            label={label}
        >
            {renderControlWithAddons(
                <div className={inputContainerClassName}>
                    <input
                        {...dataAttributes}

                        id={name}
                        type="text"
                        name={name}
                        title={title}
                        onBlur={onBlur}
                        onKeyUp={onKeyUp}
                        readOnly={readonly}
                        disabled={disabled}
                        onChange={onChange}
                        onKeyDown={onKeyDown}
                        autoFocus={autoFocus}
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
        </ComponentWithLabel>
    );
};

export default TextWithLabel;
