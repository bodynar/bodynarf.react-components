import { type ForwardRefExoticComponent, type RefAttributes } from "react";

import { createFieldRouter } from "@bbr/internalComponent/fieldRouter";

import type { AutoCompleteProps } from "../types";
import AutoCompleteField from "../components/field";

import "../../../../styles/tokens.scss";
import "./style.scss";

// The type of the constant is written out on purpose: without it the declaration of the package expands the props and loses their JSDoc
/** Text input with a dropdown suggestions list */
const AutoComplete: ForwardRefExoticComponent<AutoCompleteProps & RefAttributes<HTMLInputElement>> = createFieldRouter<
    AutoCompleteProps,
    HTMLInputElement
>(AutoCompleteField, "AutoComplete", {
    wrapperClassName: "bbr-field field"
});

export default AutoComplete;
