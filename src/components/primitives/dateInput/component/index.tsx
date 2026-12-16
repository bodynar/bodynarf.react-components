import { createFieldRouter } from "@bbr/internalComponent/fieldRouter";

import { DateInputProps } from "..";
import DateInputField from "../components/field";

import "../../../../styles/tokens.scss";
import "./style.scss";

/** Date input with inline mask and calendar popover */
const DateInput = createFieldRouter<DateInputProps, HTMLInputElement>(DateInputField, "DateInput");

export default DateInput;
