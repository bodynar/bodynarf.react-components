import { createFieldRouter } from "@bbr/internalComponent/fieldRouter";

import "../../../styles/tokens.scss";
import "./style.scss";

import { DropdownProps } from "../types";
import DropdownField from "../components/field";

/** Dropdown component */
const Dropdown = createFieldRouter<DropdownProps, HTMLElement>(DropdownField, "Dropdown", { wrapperClassName: "bbr-field field" });

export default Dropdown;
