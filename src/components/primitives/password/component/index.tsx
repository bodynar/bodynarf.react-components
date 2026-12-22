import { type ForwardRefExoticComponent, type RefAttributes } from "react";

import { createFieldRouter } from "@bbr/internalComponent/fieldRouter";

import "../../../../styles/tokens.scss";
import "./style.scss";

import type { PasswordProps } from "../types";
import PasswordField from "../components/field";

// The type of the constant is written out on purpose: without it the declaration of the package expands the props and loses their JSDoc
/** Password input component. `ref` points at the `<input>` element */
const Password: ForwardRefExoticComponent<PasswordProps & RefAttributes<HTMLInputElement>> = createFieldRouter<
    PasswordProps,
    HTMLInputElement
>(PasswordField, "Password", {
    wrapperClassName: "bbr-field bbr-input field"
});

export default Password;
