import type { CSSProperties, FocusEventHandler } from "react";

import type { Color } from "@bodynarf/utils";

import type { HorizontalPosition, BaseNotNullableInputElementProps } from "@bbr/types";

/** Color picker props type */
export interface ColorPickerProps extends Omit<
    BaseNotNullableInputElementProps<Color>,
    "style" | "loading" | "readonly" | "placeholder" | "onKeyDown" | "onKeyUp"
> {
    /**
     * Preview text configuration.
     * If provided - outlined button-like element will be rendered near picker according to configuration.
     * A click on it opens the picker
     */
    preview?: ColorPickerPreviewConfig;

    /**
     * Current color of the picker. Makes the component controlled: the picked color follows
     * this prop and changes only when it changes; picks are reported via `onValueChange`.
     *
     * When omitted — component works in uncontrolled mode (`defaultValue` is read once on mount,
     * white when it is not set).
     * Once controlled, the picker stays controlled when this prop becomes `undefined` again
     */
    value?: Color;

    /**
     * Hint for the browser autofill, like `off`.
     * `pattern` and `inputMode` are left out: a color input ignores them
     */
    autoComplete?: string;

    /**
     * Called when the focus leaves the field.
     * Moving between the input and the swatch button of `preview` does not call it
     */
    onBlur?: FocusEventHandler<HTMLElement>;
}

/** Color picker custom css properties */
export interface ColorPickerCssProperties extends CSSProperties {
    /** Selected color to use as background color */
    "--color-picker__background-color": string;

    /** Color of text to contrast with background color */
    "--color-picker__color": string;
}

/** Configuration type for preview element of color picker */
export interface ColorPickerPreviewConfig {
    /** Placement of preview element */
    position: HorizontalPosition;
}
