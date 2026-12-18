import { createFieldRouter } from "@bbr/internalComponent/fieldRouter";

import "../../../../styles/tokens.scss";
import "./style.scss";

import type { PasswordProps } from "../types";
import PasswordField from "../components/field";

/** Password input component. `ref` points at the `<input>` element */
const Password = createFieldRouter<PasswordProps, HTMLInputElement>(PasswordField, "Password", {
    wrapperClassName: "bbr-field bbr-input field"
});

export default Password;
