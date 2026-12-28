import { realpathSync } from "node:fs";
import { relative } from "node:path";
// Node 24.0 and 24.1 predate import.meta.main.
export function isEntryPoint(meta) {
    if (typeof meta.main === "boolean") return meta.main;
    return Boolean(
        process.argv[1] && relative(realpathSync(process.argv[1]), realpathSync(meta.filename)) === ""
    );
}
