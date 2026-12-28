import { realpathSync } from "node:fs";
import { relative } from "node:path";
// Node 24.0 and 24.1 predate import.meta.main.
export function isEntryPoint(meta, entry = process.argv[1]) {
    if (typeof meta.main === "boolean") return meta.main;
    if (!entry || !meta.filename) return false;
    try {
        return relative(realpathSync(entry), realpathSync(meta.filename)) === "";
    } catch (error) {
        if (["ENOENT", "ENOTDIR"].includes(error.code)) return false;
        throw error;
    }
}
