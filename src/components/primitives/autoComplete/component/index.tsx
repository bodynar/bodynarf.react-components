import { createFieldRouter } from "@bbr/internalComponent/fieldRouter";

import type { AutoCompleteProps } from "../types";
import AutoCompleteField from "../components/field";

import "../../../../styles/tokens.scss";
import "./style.scss";

/** Text input with a dropdown suggestions list */
const AutoComplete = createFieldRouter<AutoCompleteProps, HTMLInputElement>(AutoCompleteField, "AutoComplete", {
    wrapperClassName: "bbr-field field"
});

export default AutoComplete;
