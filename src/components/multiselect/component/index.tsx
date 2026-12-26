import { type ForwardRefExoticComponent, type RefAttributes } from "react";

import { createFieldRouter } from "@bbr/internalComponent/fieldRouter";

import "../../../styles/tokens.scss";
import "../../dropdown/component/style.scss";
import "./style.scss";

import type { MultiselectProps } from "../types";
import MultiselectField from "../components/field";

// The type of the constant is written out on purpose: without it the declaration of the package expands the props and loses their JSDoc
/** Multiselect component */
const Multiselect: ForwardRefExoticComponent<MultiselectProps & RefAttributes<HTMLElement>> = createFieldRouter<
    MultiselectProps,
    HTMLElement
>(MultiselectField, "Multiselect", {
    wrapperClassName: "bbr-field field"
});

export default Multiselect;
