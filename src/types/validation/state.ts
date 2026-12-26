import type { ValidationStatus } from "./status";

/** Component value validation state */
export type ValidationState = {
    /** Current status */
    status: ValidationStatus;

    /** Current status messages */
    messages?: Array<string>;
};
