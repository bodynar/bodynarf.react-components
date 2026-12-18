import { createFieldRouter } from "@bbr/internalComponent/fieldRouter";

import type { MultilineProps } from "../types";
import MultilineField from "../components/field";

import "../../../../styles/tokens.scss";
import "./style.scss";

/** Multiline textual input component. `ref` points at the `<textarea>` element */
const Multiline = createFieldRouter<MultilineProps, HTMLTextAreaElement>(MultilineField, "Multiline", {
    wrapperClassName: "bbr-field bbr-input field"
});

export default Multiline;
