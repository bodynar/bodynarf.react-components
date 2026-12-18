import type { HTMLAttributes } from "react";

/** Attributes of a text field that the browser uses for autofill and validation */
export type TextFieldElement = {
    /** Hint for the browser autofill: a field name like `email` or `postal-code`, or `off` to turn it off */
    autoComplete?: string;

    /** Regular expression the value must match for the form to be submitted */
    pattern?: string;

    /** Kind of data the field expects: picks the keyboard on touch devices */
    inputMode?: HTMLAttributes<HTMLInputElement>["inputMode"];
};
