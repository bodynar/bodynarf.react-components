import { createLabelRouter } from "@bbr/utils";

import "../../../../styles/tokens.scss";
import "./style.scss";

import { PasswordProps } from "../..";
import PasswordWithLabel from "../components/withLabel";
import PasswordWithoutLabel from "../components/withoutLabel";

/** Password input component. `ref` points at the `<input>` element */
const Password = createLabelRouter<PasswordProps, HTMLInputElement>(PasswordWithoutLabel, PasswordWithLabel, "Password");

export default Password;
