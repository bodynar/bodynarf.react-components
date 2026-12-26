import { forwardRef } from "react";

import { getClassName } from "@bodynarf/utils";

import { ElementSize } from "@bbr/types";
import { getSizeClassName, getStyleClassName } from "@bbr/utils";

import type { ColorPickerProps } from "../../types";
import ColorPickerControl from "../picker";

/** Props of the color picker field: everything of {@link ColorPickerProps} but the label, which the router renders */
export type ColorPickerFieldProps = Omit<ColorPickerProps, "label"> & {
    /** Identifier of the input: the label and the hint refer to it */
    id: string;
};

/** Color picker field: the `<input type="color">` and, with `preview`, the swatch button */
const ColorPickerField = forwardRef<HTMLInputElement, ColorPickerFieldProps>(
    (
        {
            preview,
            name,
            id,
            required,
            defaultValue,
            value,
            onValueChange,
            validationState,
            disabled = false,
            rounded = false,
            size = ElementSize.Normal,
            autoFocus = false,
            autoComplete,
            onFocus,
            onBlur,

            hint,
            className,
            title,
            data
        },
        ref
    ) => {
        const inputName = name ?? id;

        const elClassName = getClassName([
            className,
            rounded ? "is-rounded" : "",
            getStyleClassName(undefined, validationState),
            getSizeClassName(size, ElementSize.Normal),
            "input",
            "bbr-color-picker__input"
        ]);

        return (
            <ColorPickerControl
                id={id}
                ref={ref}
                size={size}
                hint={hint}
                data={data}
                value={value}
                title={title}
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
        );
    }
);

ColorPickerField.displayName = "ColorPickerField";

export default ColorPickerField;
