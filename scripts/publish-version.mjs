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
import { dirname, join, relative, isAbsolute, sep, resolve, basename } from "node:path";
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

function contains(parent, child) {
    const local = relative(parent, child);
    return !isAbsolute(local) && local !== ".." && !local.startsWith(".." + sep);
}
function plannedPath(path) {
    const absolute = resolve(path);
    if (inspect(absolute)) return realpathSync(absolute);
    const parent = dirname(absolute);
    if (parent === absolute) throw Error("Unavailable filesystem root: " + absolute);
    return join(plannedPath(parent), basename(absolute));
}
function cleanUp(path) {
    try {
        remove(path);
    } catch (error) {
        console.warn("Clean up documentation files in %s: %o", path, error);
    }
}

function checkLayout(root, work, source, previous) {
    const publicDir = dirname(root);
    const assets = plannedPath(publicDir);
    const recovery = plannedPath(work);
    const staging = plannedPath(source);
    const saved = plannedPath(previous);
    if (contains(assets, recovery)) throw Error("Recovery directory must be outside public: " + work);
    if (
        contains(staging, recovery) ||
        contains(staging, assets) ||
        contains(assets, staging) ||
        contains(saved, staging) ||
        contains(staging, saved)
    )
        throw Error("Staging overlaps documentation or recovery paths: " + source);
    requireDirectory(publicDir);
    requireDirectory(root);
    requireDirectory(work);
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
        try {
            renameSync(previous, join(quarantine, "catalog"));
        } catch (failure) {
            cleanUp(quarantine);
            throw failure;
        }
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
export function publishVersion(source, root, version, work, move = renameSync) {
    if (typeof version !== "string" || !versionPattern.test(version))
        throw Error("Invalid documentation version");
    const target = inside(root, version),
        previous = backupPath(work, version);
    checkLayout(root, work, source, previous);
    const installed = Boolean(inspect(target));
    if (installed) validateDirectory(target, version);
    const backup = checkBackup(previous, version, installed);
    let temp;
    let keepTemp = false;
    let rollback = !installed && backup ? previous : undefined;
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
            // Keep a pre-existing, verified backup in place until the new version is installed.
            const saved = backup ? join(temp, "installed") : previous;
            move(target, saved);
            rollback = saved;
        }
        move(copy, target);
    } catch (error) {
        if (rollback) {
            // Keep the installed version on disk if restoring it fails.
            keepTemp = rollback !== previous;
            if (!inspect(target)) {
                restore(rollback, target, error);
                keepTemp = false;
            }
        }
        throw error;
    } finally {
        if (temp && !keepTemp) cleanUp(temp);
    }
    if (installed || backup) cleanUp(previous);
}
