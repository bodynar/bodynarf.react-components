import { createLabelRouter } from "@bbr/utils";

import "../../../styles/tokens.scss";
import "./style.scss";

import { DropdownProps } from "..";
import DropdownWithLabel from "../components/withLabel";
import DropdownWithoutLabel from "../components/withoutLabel";

/** Dropdown component */
const Dropdown = createLabelRouter<DropdownProps, HTMLElement>(DropdownWithoutLabel, DropdownWithLabel, "Dropdown");

export default Dropdown;
