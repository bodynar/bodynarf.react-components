import { cpSync, lstatSync, renameSync, mkdirSync, mkdtempSync, rmSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { inside, versionPattern } from "./load-catalog.mjs";
import { readRecord } from "./verify.mjs";

const inspect = (path) => lstatSync(path, { throwIfNoEntry: false });
function requireDirectory(path) {
    mkdirSync(path, { recursive: true });
    if (!lstatSync(path).isDirectory()) throw Error("Unexpected documentation directory: " + path);
}
function validateDirectory(path, version) {
    const file = join(path, "catalog.json");
    if (!inspect(path)?.isDirectory() || !inspect(file)?.isFile() || readRecord(file).version !== version)
        throw Error("Refusing to replace unrecognised documentation directory: " + path);
}

export const backupPath = (work, version) => inside(work, "previous-" + version);

// Sequential builds in a trusted checkout. The caller owns staging, including on failure.
// Keep both rollback data and incomplete cross-volume copies outside Vite's public directory.
export function publishVersion(source, root, version, work) {
    if (typeof version !== "string" || !versionPattern.test(version))
        throw Error("Invalid documentation version");
    // Do not publish through a linked public directory.
    if (inspect(dirname(root))?.isSymbolicLink())
        throw Error("Unexpected documentation parent: " + dirname(root));
    requireDirectory(root);
    requireDirectory(work);
    const legacy = readdirSync(root).find((name) => /^\.bbr-(previous|copy)-/.test(name));
    if (legacy)
        throw Error("Recover legacy build files outside public before continuing: " + join(root, legacy));
    const target = inside(root, version),
        previous = backupPath(work, version);
    const discard = () => rmSync(previous, { recursive: true, force: true, maxRetries: 3 });
    const installed = Boolean(inspect(target));
    if (installed) validateDirectory(target, version);
    let backup = Boolean(inspect(previous));
    if (backup) {
        try {
            validateDirectory(previous, version);
        } catch (error) {
            if (!installed || !inspect(previous)?.isDirectory()) throw error;
            const quarantine = mkdtempSync(join(work, "recovery-"));
            renameSync(previous, join(quarantine, "catalog"));
            console.warn("Preserved incomplete backup in " + quarantine, error.message);
            backup = false;
        }
        if (installed && backup) discard();
    }
    let temp;
    try {
        try {
            validateDirectory(source, version);
            temp = mkdtempSync(join(work, "copy-"));
            const copy = join(temp, "catalog");
            cpSync(source, copy, { recursive: true, errorOnExist: true, force: false });
            if (installed) renameSync(target, previous);
            renameSync(copy, target);
        } catch (error) {
            if (!inspect(target) && inspect(previous)) {
                try {
                    renameSync(previous, target);
                } catch (rollback) {
                    throw new AggregateError([error, rollback], "Catalog recovery needed at " + previous, {
                        cause: error
                    });
                }
            }
            throw error;
        }
        if (installed || backup) discard();
    } finally {
        try {
            if (temp) rmSync(temp, { recursive: true, force: true, maxRetries: 3 });
        } catch (error) {
            console.warn("Clean up temporary documentation in " + temp, error.message);
        }
    }
}
