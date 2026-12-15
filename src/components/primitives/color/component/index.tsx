import { createLabelRouter } from "@bbr/utils";

import "../../../../styles/tokens.scss";
import "./style.scss";

import { ColorPickerProps } from "..";
import ColorPickerWithoutLabel from "../components/withoutLabel";
import ColorPickerWithLabel from "../components/withLabel";

/** Color picker component. `ref` points at the `<input type="color">` element */
const ColorPicker = createLabelRouter<ColorPickerProps, HTMLInputElement>(ColorPickerWithoutLabel, ColorPickerWithLabel, "ColorPicker");

export default ColorPicker;
