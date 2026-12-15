import { createLabelRouter } from "@bbr/utils";

import { TextProps } from "..";
import TextWithLabel from "../components/withLabel";
import TextWithoutLabel from "../components/withoutLabel";

/** Textual input component. `ref` points at the `<input>` element */
const Text = createLabelRouter<TextProps, HTMLInputElement>(TextWithoutLabel, TextWithLabel, "Text");

export default Text;
