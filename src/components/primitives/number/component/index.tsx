import { createFieldRouter } from "@bbr/internalComponent/fieldRouter";

import type { NumberProps } from "../types";
import NumberField from "../components/field";

/** Number input component. `ref` points at the `<input>` element */
const Number = createFieldRouter<NumberProps, HTMLInputElement>(NumberField, "Number", { wrapperClassName: "bbr-field bbr-input field" });

export default Number;
