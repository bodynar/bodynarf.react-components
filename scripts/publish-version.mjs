import { cpSync, lstatSync, renameSync, mkdirSync, mkdtempSync, rmSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { inside, versionPattern } from "./load-catalog.mjs";

const inspect = (path) => lstatSync(path, { throwIfNoEntry: false });
function generated(path, version) {
    const info = inspect(path);
    if (!info) return false;
    const file = join(path, "catalog.json");
    if (
        !info.isDirectory() ||
        !inspect(file)?.isFile() ||
        JSON.parse(readFileSync(file, "utf8"))?.version !== version
    )
        throw Error("Refusing to replace unrecognised documentation directory: " + path);
    return true;
}

function install(source, root, target) {
    try {
        renameSync(source, target);
    } catch (error) {
        if (error.code !== "EXDEV") throw error;
        // Linked node_modules can place staging on a different volume.
        const temp = mkdtempSync(join(root, ".bbr-copy-"));
        try {
            const copy = join(temp, "catalog");
            cpSync(source, copy, { recursive: true });
            renameSync(copy, target);
        } finally {
            rmSync(temp, { recursive: true, force: true, maxRetries: 3 });
        }
    }
}

// One documentation build at a time. Recover an interrupted swap on the next invocation.
export function publishVersion(source, root, version) {
    if (!versionPattern.test(version)) throw Error("Invalid documentation version");
    if (!inspect(dirname(root))?.isDirectory()) throw Error("Unexpected documentation parent");
    if (!inspect(root)) mkdirSync(root);
    if (!lstatSync(root).isDirectory()) throw Error("Unexpected documentation root");
    const target = inside(root, version);
    const previous = inside(root, ".bbr-previous-" + version);
    const discard = () => rmSync(previous, { recursive: true, force: true, maxRetries: 3 });
    if (generated(previous, version)) {
        if (generated(target, version)) discard();
        else renameSync(previous, target);
    }
    if (!generated(target, version)) return install(source, root, target);
    renameSync(target, previous);
    try {
        install(source, root, target);
    } catch (error) {
        try {
            renameSync(previous, target);
        } catch (rollback) {
            throw new AggregateError([error, rollback], "Catalog recovery needed at " + previous, {
                cause: error
            });
        }
        throw error;
    }
    discard();
}
