import { type ForwardRefExoticComponent, type RefAttributes } from "react";

import { createFieldRouter } from "@bbr/internalComponent/fieldRouter";

import type { DateInputProps } from "../types";
import DateInputField from "../components/field";

import "../../../../styles/tokens.scss";
import "./style.scss";

// The type of the constant is written out on purpose: without it the declaration of the package expands the props and loses their JSDoc
/** Date input with inline mask and calendar popover */
const DateInput: ForwardRefExoticComponent<DateInputProps & RefAttributes<HTMLInputElement>> = createFieldRouter<
    DateInputProps,
    HTMLInputElement
>(DateInputField, "DateInput", { wrapperClassName: "bbr-field field" });

export default DateInput;
