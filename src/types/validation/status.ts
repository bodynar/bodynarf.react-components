/** Component value validation status */
export enum ValidationStatus {
    /** Validation has not been performed: the field has not been checked yet */
    None = "none",

    /** Value is valid */
    Valid = "valid",

    /** Value has failed a validator check */
    Invalid = "invalid",
}
