import { createLabelRouter } from "@bbr/utils";

import { AutoCompleteProps } from "..";
import AutoCompleteWithLabel from "../components/withLabel";
import AutoCompleteWithoutLabel from "../components/withoutLabel";

import "../../../../styles/tokens.scss";
import "./style.scss";

/** Text input with a dropdown suggestions list */
const AutoComplete = createLabelRouter<AutoCompleteProps, HTMLInputElement>(AutoCompleteWithoutLabel, AutoCompleteWithLabel, "AutoComplete");

export default AutoComplete;
