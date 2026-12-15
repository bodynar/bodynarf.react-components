import { forwardRef } from "react";

import { getClassName } from "@bodynarf/utils";

import { ElementSize } from "@bbr/types";
import { useStableId } from "@bbr/hooks";
import { getSizeClassName, getStyleClassName } from "@bbr/utils";

import { ColorPickerProps } from "../..";
import ColorPickerControl from "../picker";

/** Color picker component without form label */
const ColorPickerWithoutLabel = forwardRef<HTMLInputElement, ColorPickerProps>(({
    preview,
    name, id, required,
    defaultValue, value, onValueChange,
    validationState,
    disabled = false, rounded = false, size = ElementSize.Normal,
    autoFocus = false, autoComplete, onFocus, onBlur,

    className, title, data,
    hint,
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
        <div
            className="bbr-color-picker"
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
        </div>
    );
});

ColorPickerWithoutLabel.displayName = "ColorPickerWithoutLabel";

export default ColorPickerWithoutLabel;
