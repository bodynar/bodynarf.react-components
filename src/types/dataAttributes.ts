/**
 * Html data-* attributes.
 * Every key with a defined value is set on the html element as a `data-{key}` attribute
 */
export type DataAttributes = {
    /** Single data-* attribute value */
    [key: string]: unknown;
};
