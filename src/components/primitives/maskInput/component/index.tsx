import { FC, PointerEvent as ReactPointerEvent } from "react";

import { generateGuid, getClassName, isNotNullish } from "@bodynarf/utils";

import { ElementSize } from "@bbr/types";
import { getSizeClassName, getStyleClassName, mapDataAttributes, renderControlWithAddons } from "@bbr/utils";
import InternalHint from "@bbr/internalComponent/hint";
import ComponentWithLabel from "@bbr/internalComponent/componentWithLabel";
import Icon from "@bbr/components/icon";

import { MaskInputProps } from "..";
import { useMaskInput } from "./useMaskInput";

import "./style.scss";

/** Keeps the focus in the field when the clear button is pressed */
const keepFocus = (event: ReactPointerEvent<HTMLSpanElement>): void => event.preventDefault();

/** Text input that keeps the entered characters within a mask */
const MaskInput: FC<MaskInputProps> = ({
    defaultValue, value, onValueChange, validationState,
    name = generateGuid(),
    style, size = ElementSize.Normal,
    readonly = false, disabled = false,
    rounded = false, loading = false, autoFocus = false,
    label, placeholder,
    onBlur,
    onKeyDown,
    onKeyUp,
    mask, tokens, transform, modify,
    clearable = false, clearTitle = "Clear",
    onRawValueChange,

    className, title, data,
    hint,
    addonLeft, addonRight,
}) => {
    const {
        ref, text,
        onChange, onClear, onCompositionStart, onCompositionEnd,
    } = useMaskInput({
        defaultValue, value,
        mask, modify, onRawValueChange, onValueChange, tokens, transform,
    });

    const sizeClassName = getSizeClassName(size, ElementSize.Normal);
    const showClear = clearable && text !== "" && !disabled && !loading;
    const hasAddons = isNotNullish(addonLeft) || isNotNullish(addonRight);

    const inputClassName = getClassName([
        className,
        sizeClassName,
        rounded ? "is-rounded" : "",
        getStyleClassName(style, validationState),
        "input",
        "bbr-mask-input__input",
    ]);

    const controlClassName = getClassName([
        "control",
        loading ? "is-loading" : "",
        showClear ? "has-icons-right" : "",
        hasAddons ? "is-expanded" : "",
    ]);

    const clearClassName = getClassName(["icon", "is-right", sizeClassName, "bbr-mask-input__clear"]);
    const dataAttributes = mapDataAttributes(data);

    const control = (
        <div className={controlClassName}>
            <input
                {...dataAttributes}

                ref={ref}
                id={name}
                type="text"
                name={name}
                value={text}
                title={title}
                autoComplete="off"
                readOnly={readonly}
                disabled={disabled}
                autoFocus={autoFocus}
                placeholder={placeholder}
                className={inputClassName}

                onBlur={onBlur}
                onKeyUp={onKeyUp}
                onChange={onChange}
                onKeyDown={onKeyDown}
                onCompositionEnd={onCompositionEnd}
                onCompositionStart={onCompositionStart}
            />

            {showClear
                ? (
                    <span
                        role="button"
                        onClick={onClear}
                        title={clearTitle}
                        onPointerDown={keepFocus}
                        className={clearClassName}
                    >
                        <Icon
                            name="x-lg"
                            size={size}
                        />
                    </span>
                )
                : null}
        </div>
    );

    const field = (
        <>
            {renderControlWithAddons(control, addonLeft, addonRight)}
            <InternalHint
                hint={hint}
                validationState={validationState}
            />
        </>
    );

    if (isNotNullish(label)) {
        return (
            <ComponentWithLabel
                id={name}
                size={size}
                label={label}
            >
                {field}
            </ComponentWithLabel>
        );
    }

    return (
        <div className="bbr-field field">
            {field}
        </div>
    );
};

export default MaskInput;
