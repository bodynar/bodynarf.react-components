import { forwardRef } from "react";

import { getClassName } from "@bodynarf/utils";

import { BaseInputWithLabel, ElementSize } from "@bbr/types";
import { useStableId } from "@bbr/hooks";
import { getSizeClassName, getStyleClassName } from "@bbr/utils";
import ComponentWithLabel from "@bbr/internalComponent/componentWithLabel";

import { ColorPickerProps } from "../..";
import ColorPickerControl from "../picker";

/** Color picker component with form label */
const ColorPickerWithLabel = forwardRef<HTMLInputElement, BaseInputWithLabel<ColorPickerProps>>(({
    preview,
    name, id, required,
    defaultValue, value, onValueChange,
    validationState,
    disabled = false, rounded = false, size = ElementSize.Normal,
    autoFocus = false, autoComplete, onFocus, onBlur,
    label,

    hint,
    className, title, data,
}, ref) => {
    const elementId = useStableId(id);
    const inputName = name ?? elementId;

    const elClassName = getClassName([
        className,
        rounded ? "is-rounded" : "",
        getStyleClassName(undefined, validationState),
        getSizeClassName(size, ElementSize.Normal),
        "input",
    ]);

    return (
        <ComponentWithLabel
            size={size}
            label={label}
            id={elementId}
        >
            <ColorPickerControl
                ref={ref}
                size={size}
                hint={hint}
                data={data}
                value={value}
                title={title}
                id={elementId}
                onBlur={onBlur}
                name={inputName}
                preview={preview}
                onFocus={onFocus}
                required={required}
                disabled={disabled}
                autoFocus={autoFocus}
                autoComplete={autoComplete}
                defaultValue={defaultValue}
                onValueChange={onValueChange}
                elementClassName={elClassName}
                validationState={validationState}
            />
        </ComponentWithLabel>
    );
});

ColorPickerWithLabel.displayName = "ColorPickerWithLabel";

export default ColorPickerWithLabel;
