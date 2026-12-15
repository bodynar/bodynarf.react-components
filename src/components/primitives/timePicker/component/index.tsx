import { createLabelRouter } from "@bbr/utils";

import { TimePickerProps } from "../types";
import TimePickerWithoutLabel from "../components/withoutLabel";
import TimePickerWithLabel from "../components/withLabel";

import "../../../../styles/tokens.scss";
import "./style.scss";

/** TimePicker component — masked input or popover picker */
const TimePicker = createLabelRouter<TimePickerProps, HTMLInputElement>(TimePickerWithoutLabel, TimePickerWithLabel, "TimePicker");

export default TimePicker;
