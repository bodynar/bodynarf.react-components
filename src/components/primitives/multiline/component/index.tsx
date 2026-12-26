import { type ForwardRefExoticComponent, type RefAttributes } from "react";

import { createFieldRouter } from "@bbr/internalComponent/fieldRouter";

import type { MultilineProps } from "../types";
import MultilineField from "../components/field";

import "../../../../styles/tokens.scss";
import "./style.scss";

// The type of the constant is written out on purpose: without it the declaration of the package expands the props and loses their JSDoc
/** Multiline textual input component. `ref` points at the `<textarea>` element */
const Multiline: ForwardRefExoticComponent<MultilineProps & RefAttributes<HTMLTextAreaElement>> = createFieldRouter<
    MultilineProps,
    HTMLTextAreaElement
>(MultilineField, "Multiline", {
    wrapperClassName: "bbr-field bbr-input field"
});

export default Multiline;
