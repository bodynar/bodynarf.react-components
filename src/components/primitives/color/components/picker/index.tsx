import { type ChangeEvent, type FocusEvent, forwardRef, useCallback } from "react";

import { getClassName, getFontColorFromString, hexToRgb, isNotNullish, isNullish, rgbToHex, whiteHex } from "@bodynarf/utils";

import { ElementPosition, ElementSize } from "@bbr/types";
import { useControllableState, useElementRef, useMergeRefs } from "@bbr/hooks";
import { getFieldAriaAttributes, getFieldHintId, getSizeClassName, mapDataAttributes } from "@bbr/utils";
import InternalHint from "@bbr/internalComponent/hint";

import type { ColorPickerCssProperties, ColorPickerProps } from "../../types";

/** Props of `ColorPickerControl` */
export type ColorPickerControlProps = Required<Pick<ColorPickerProps, "id" | "name">> &
    Pick<
        ColorPickerProps,
        | "required"
        | "title"
        | "data"
        | "hint"
        | "validationState"
        | "disabled"
        | "autoFocus"
        | "size"
        | "autoComplete"
        | "onFocus"
        | "onBlur"
        | "value"
        | "defaultValue"
        | "onValueChange"
        | "preview"
    > & {
        /** Class names of the `<input>` element */
        elementClassName: string;
    };

/**
 * Color picker container component: the `<input type="color">` and, when `preview` is set,
 * the swatch button that opens the picker
 */
const ColorPickerControl = forwardRef<HTMLInputElement, ColorPickerControlProps>(
    (
        {
            value,
            defaultValue,
            onValueChange,
            elementClassName,
            preview,
            name,
            id,
            required,
            disabled = false,
            autoFocus = false,
            size,
            title,
            data,
            autoComplete,
            onFocus,
            onBlur,
            hint,
            validationState
        },
        ref
    ) => {
        const onColorChange = useCallback(
            (nextHex: string) => {
                const color = hexToRgb(nextHex);

                if (isNotNullish(color)) {
                    onValueChange?.(color);
                }
            },
            [onValueChange]
        );

        const [shownHex, setHex] = useControllableState<string>({
            value: isNullish(value) ? undefined : rgbToHex(value),
            defaultValue: isNullish(defaultValue) ? whiteHex : rgbToHex(defaultValue),
            onValueChange: onColorChange
        });

        const inputRef = useElementRef<HTMLInputElement>();
        const mergedRef = useMergeRefs([ref, inputRef]);

        /** Opens the native picker of the input from the swatch button */
        const openPicker = useCallback(() => {
            const input = inputRef.current;

            if (isNullish(input)) {
                return;
            }

            if (typeof input.showPicker === "function") {
                try {
                    input.showPicker();

                    return;
                } catch {
                    // The browser refuses `showPicker` outside a user gesture: the input is clicked instead
                }
            }

            input.focus();
            input.click();
        }, [inputRef]);

        const onChange = useCallback((event: ChangeEvent<HTMLInputElement>) => setHex(event.target.value), [setHex]);

        const hexValue = shownHex ?? whiteHex;
        const hasPreview = isNotNullish(preview);
        const isPreviewRight = preview?.position === ElementPosition.Right;

        const dataAttributes = mapDataAttributes(data);
        const fieldAriaAttributes = getFieldAriaAttributes(id, { hint, validationState });

        // The focus moving between the input and the swatch stays inside the field, so it is not a blur of it
        const onFieldBlur = useCallback(
            (event: FocusEvent<HTMLElement>) => {
                if (!event.currentTarget.contains(event.relatedTarget)) {
                    onBlur?.(event);
                }
            },
            [onBlur]
        );

        // The control keeps a gap with the swatch
        let controlMarginClassName = "";

        if (hasPreview) {
            controlMarginClassName = isPreviewRight ? "ml-1" : "mr-1";
        }

        const controlClassName = getClassName(["control", "bbr-input", hasPreview ? "is-flex-grow-1" : "", controlMarginClassName]);
        const previewClassName = getClassName([
            "bbr-color-picker__preview",
            "button",
            "is-outlined",
            getSizeClassName(size, ElementSize.Normal)
        ]);

        const input = (
            <input
                {...dataAttributes}
                {...fieldAriaAttributes}

                id={id}
                name={name}
                type="color"
                title={title}
                ref={mergedRef}
                value={hexValue}
                onFocus={onFocus}
                required={required}
                disabled={disabled}
                onChange={onChange}
                autoFocus={autoFocus}
                autoComplete={autoComplete}
                className={elementClassName}
            />
        );

        // With the swatch the blur of the field is tracked on the container that holds both
        const control = (
            <div className={controlClassName} onBlur={hasPreview ? undefined : onFieldBlur}>
                {input}
            </div>
        );

        const previewButton = (
            <button
                type="button"
                title={title}
                disabled={disabled}
                onClick={openPicker}
                className={previewClassName}
                style={
                    {
                        "--color-picker__background-color": hexValue,
                        "--color-picker__color": getFontColorFromString(hexValue)
                    } as ColorPickerCssProperties
                }
            >
                {hexValue}
            </button>
        );

        return (
            <>
                {hasPreview ? (
                    <div onBlur={onFieldBlur} className="is-flex is-flex-direction-row is-flex-wrap-nowrap is-justify-content-start">
                        {isPreviewRight ? (
                            <>
                                {control}
                                {previewButton}
                            </>
                        ) : (
                            <>
                                {previewButton}
                                {control}
                            </>
                        )}
                    </div>
                ) : (
                    control
                )}
                <InternalHint hint={hint} id={getFieldHintId(id)} validationState={validationState} />
            </>
        );
    }
);

ColorPickerControl.displayName = "ColorPickerControl";

export default ColorPickerControl;
