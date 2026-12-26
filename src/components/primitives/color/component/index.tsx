import { createFieldRouter } from "@bbr/internalComponent/fieldRouter";

import "../../../../styles/tokens.scss";
import "./style.scss";

import type { ColorPickerProps } from "../types";
import ColorPickerField from "../components/field";

/** Color picker component. `ref` points at the `<input type="color">` element */
const ColorPicker = createFieldRouter<ColorPickerProps, HTMLInputElement>(ColorPickerField, "ColorPicker", {
    wrapperClassName: "bbr-color-picker"
});

export default ColorPicker;
