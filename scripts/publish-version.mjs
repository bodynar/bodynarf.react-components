import {
    cpSync,
    lstatSync,
    renameSync,
    mkdirSync,
    mkdtempSync,
    rmSync,
    readdirSync,
    realpathSync
} from "node:fs";
import { dirname, join, relative, isAbsolute, sep } from "node:path";
import { inside, isValidCatalog, versionPattern } from "./load-catalog.mjs";
import { readRecord } from "./verify.mjs";

const inspect = (path) => lstatSync(path, { throwIfNoEntry: false });
const remove = (path) => rmSync(path, { recursive: true, force: true, maxRetries: 3 });
export const backupPath = (work, version) => inside(work, "previous-" + version);

function requireDirectory(path) {
    mkdirSync(path, { recursive: true });
    if (!lstatSync(path).isDirectory()) throw Error("Unexpected documentation directory: " + path);
}
function validateDirectory(path, version) {
    const file = join(path, "catalog.json");
    if (!inspect(path)?.isDirectory() || !inspect(file)?.isFile() || !isValidCatalog(readRecord(file), version))
        throw Error("Refusing to replace unrecognised documentation directory: " + path);
}

function checkLayout(root, work) {
    const publicDir = dirname(root);
    requireDirectory(publicDir);
    requireDirectory(root);
    requireDirectory(work);
    const local = relative(realpathSync(publicDir), realpathSync(work));
    if (!isAbsolute(local) && local !== ".." && !local.startsWith(".." + sep))
        throw Error("Recovery directory must be outside public: " + work);
    if (lstatSync(work).dev !== lstatSync(root).dev)
        throw Error("Recovery and public directories must be on the same filesystem");
    for (const [dir, pattern] of [
        [publicDir, /^\.bbr-backup-/],
        [root, /^\.bbr-(previous|copy)-/]
    ]) {
        const legacy = readdirSync(dir).find((name) => pattern.test(name));
        if (legacy)
            throw Error("Recover legacy build files outside public before continuing: " + join(dir, legacy));
    }
}

function checkBackup(previous, version, installed) {
    if (!inspect(previous)) return false;
    try {
        validateDirectory(previous, version);
        return true;
    } catch (error) {
        if (!installed || !inspect(previous)?.isDirectory())
            throw Error("Inspect recovery directory before rebuilding: " + previous, { cause: error });
        const quarantine = mkdtempSync(join(dirname(previous), "recovery-"));
        renameSync(previous, join(quarantine, "catalog"));
        console.warn("Preserved incomplete backup in %s", quarantine, error);
        return false;
    }
}

function restore(previous, target, error) {
    try {
        renameSync(previous, target);
    } catch (rollback) {
        throw new AggregateError([error, rollback], "Catalog recovery needed at " + previous, { cause: error });
    }
    console.warn("Restored previous documentation from %s to %s", previous, target);
}

// The caller owns staging, which may be on another volume. Only rename between work and public.
export function publishVersion(source, root, version, work) {
    if (typeof version !== "string" || !versionPattern.test(version))
        throw Error("Invalid documentation version");
    checkLayout(root, work);
    const target = inside(root, version),
        previous = backupPath(work, version);
    const installed = Boolean(inspect(target));
    if (installed) validateDirectory(target, version);
    const backup = checkBackup(previous, version, installed);
    let temp;
    let rollback = !installed && backup;
    try {
        validateDirectory(source, version);
        temp = mkdtempSync(join(work, "copy-"));
        const copy = join(temp, "catalog");
        cpSync(source, copy, {
            recursive: true,
            filter(path) {
                const item = lstatSync(path);
                if (!item.isDirectory() && !item.isFile())
                    throw Error("Unexpected staged documentation entry: " + path);
                return true;
            }
        });
        if (installed) {
            if (backup) remove(previous);
            renameSync(target, previous);
            rollback = true;
        }
        renameSync(copy, target);
    } catch (error) {
        if (rollback && !inspect(target)) restore(previous, target, error);
        throw error;
    } finally {
        try {
            if (temp) remove(temp);
        } catch (error) {
            console.warn("Clean up temporary documentation in %s", temp, error);
        }
    }
    if (installed || backup) remove(previous);
}
