import { createLabelRouter } from "@bbr/utils";

import { DateInputProps } from "..";
import DateInputWithoutLabel from "../components/withoutLabel";
import DateInputWithLabel from "../components/withLabel";

import "../../../../styles/tokens.scss";
import "./style.scss";

/** Date input with inline mask and calendar popover */
const DateInput = createLabelRouter<DateInputProps, HTMLInputElement>(DateInputWithoutLabel, DateInputWithLabel, "DateInput");

export default DateInput;
