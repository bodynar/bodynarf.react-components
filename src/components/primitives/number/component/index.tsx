import { type ForwardRefExoticComponent, type RefAttributes } from "react";

import { createFieldRouter } from "@bbr/internalComponent/fieldRouter";

import type { NumberProps } from "../types";
import NumberField from "../components/field";

// The type of the constant is written out on purpose: without it the declaration of the package expands the props and loses their JSDoc
/** Number input component. `ref` points at the `<input>` element */
const Number: ForwardRefExoticComponent<NumberProps & RefAttributes<HTMLInputElement>> = createFieldRouter<NumberProps, HTMLInputElement>(
    NumberField,
    "Number",
    { wrapperClassName: "bbr-field bbr-input field" }
);

export default Number;
