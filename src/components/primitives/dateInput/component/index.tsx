import { createFieldRouter } from "@bbr/internalComponent/fieldRouter";

import type { DateInputProps } from "../types";
import DateInputField from "../components/field";

import "../../../../styles/tokens.scss";
import "./style.scss";

/** Date input with inline mask and calendar popover */
const DateInput = createFieldRouter<DateInputProps, HTMLInputElement>(DateInputField, "DateInput", { wrapperClassName: "bbr-field field" });

export default DateInput;
