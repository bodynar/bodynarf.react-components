import { createLabelRouter } from "@bbr/utils";

import { MultilineProps } from "..";
import MultilineWithoutLabel from "../components/withoutLabel";
import MultilineWithLabel from "../components/withLabel";

import "../../../../styles/tokens.scss";
import "./style.scss";

/** Multiline textual input component. `ref` points at the `<textarea>` element */
const Multiline = createLabelRouter<MultilineProps, HTMLTextAreaElement>(MultilineWithoutLabel, MultilineWithLabel, "Multiline");

export default Multiline;
