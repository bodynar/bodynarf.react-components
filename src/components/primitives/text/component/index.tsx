import { createFieldRouter } from "@bbr/internalComponent/fieldRouter";

import type { TextProps } from "../types";
import TextField from "../components/field";

/** Textual input component. `ref` points at the `<input>` element */
const Text = createFieldRouter<TextProps, HTMLInputElement>(TextField, "Text", { wrapperClassName: "bbr-field bbr-input field" });

export default Text;
