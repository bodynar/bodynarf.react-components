import { createLabelRouter } from "@bbr/utils";

import { NumberProps } from "..";
import NumberWithLabel from "../components/withLabel";
import NumberWithoutLabel from "../components/withoutLabel";

/** Number input component. `ref` points at the `<input>` element */
const Number = createLabelRouter<NumberProps, HTMLInputElement>(NumberWithoutLabel, NumberWithLabel, "Number");

export default Number;
