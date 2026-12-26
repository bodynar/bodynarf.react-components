import { type ForwardRefExoticComponent, type RefAttributes } from "react";

import { createFieldRouter } from "@bbr/internalComponent/fieldRouter";

import type { TextProps } from "../types";
import TextField from "../components/field";

// The type of the constant is written out on purpose: without it the declaration of the package expands the props and loses their JSDoc
/** Textual input component. `ref` points at the `<input>` element */
const Text: ForwardRefExoticComponent<TextProps & RefAttributes<HTMLInputElement>> = createFieldRouter<TextProps, HTMLInputElement>(
    TextField,
    "Text",
    { wrapperClassName: "bbr-field bbr-input field" }
);

export default Text;
