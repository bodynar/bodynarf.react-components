import { createFieldRouter } from "@bbr/internalComponent/fieldRouter";

import type { TimePickerProps } from "../types";
import TimePickerField from "../components/field";

import "../../../../styles/tokens.scss";
import "./style.scss";

/** TimePicker component — masked input or popover picker */
const TimePicker = createFieldRouter<TimePickerProps, HTMLInputElement>(TimePickerField, "TimePicker", {
    wrapperClassName: "bbr-field field"
});

export default TimePicker;
