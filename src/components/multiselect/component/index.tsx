import { createFieldRouter } from "@bbr/internalComponent/fieldRouter";

import "../../../styles/tokens.scss";
import "../../dropdown/component/style.scss";
import "./style.scss";

import type { MultiselectProps } from "../types";
import MultiselectField from "../components/field";

/** Multiselect component */
const Multiselect = createFieldRouter<MultiselectProps, HTMLElement>(MultiselectField, "Multiselect", {
    wrapperClassName: "bbr-field field"
});

export default Multiselect;
