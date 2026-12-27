import { loadCatalog } from "./load-catalog.mjs";
import { validateEntry } from "../src/shared/validate.ts";

export function validateProps(version, name, values) {
    let catalog;
    try {
        catalog = loadCatalog(version);
    } catch (error) {
        return { valid: false, errors: [{ path: "version", reason: error.message }], unchecked: [] };
    }
    return validateEntry(catalog.entries, name, values);
}
