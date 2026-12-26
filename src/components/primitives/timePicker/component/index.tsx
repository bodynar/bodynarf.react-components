import { type ForwardRefExoticComponent, type RefAttributes } from "react";

import { createFieldRouter } from "@bbr/internalComponent/fieldRouter";

import type { TimePickerProps } from "../types";
import TimePickerField from "../components/field";

import "../../../../styles/tokens.scss";
import "./style.scss";

// The type of the constant is written out on purpose: without it the declaration of the package expands the props and loses their JSDoc
/** TimePicker component — masked input or popover picker */
const TimePicker: ForwardRefExoticComponent<TimePickerProps & RefAttributes<HTMLInputElement>> = createFieldRouter<
    TimePickerProps,
    HTMLInputElement
>(TimePickerField, "TimePicker", {
    wrapperClassName: "bbr-field field"
});

export default TimePicker;
