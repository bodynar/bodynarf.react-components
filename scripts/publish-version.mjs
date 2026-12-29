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

const copyPrefix = "copy-";
const previousPrefix = "previous-";
const recoveryPrefix = "recovery-";
const reservedPrefixes = [copyPrefix, previousPrefix, recoveryPrefix];
const installedName = "installed";
const inspect = (path) => lstatSync(path, { throwIfNoEntry: false });
const remove = (path) => rmSync(path, { recursive: true, force: true, maxRetries: 3 });
export const backupPath = (work, version) => inside(work, previousPrefix + version);

function requireDirectory(path) {
    mkdirSync(path, { recursive: true });
    if (!lstatSync(path).isDirectory()) throw new Error("Unexpected documentation directory: " + path);
}
function validateDirectory(path, version) {
    const file = join(path, "catalog.json");
    if (
        !inspect(path)?.isDirectory() ||
        !inspect(file)?.isFile() ||
        !isValidCatalog(readRecord(file), version)
    )
        throw new Error("Refusing to replace unrecognised documentation directory: " + path);
}

function layoutRelative(parent, child) {
    // Resolve existing ancestors first. Conservatively check planned paths on case-insensitive macOS volumes.
    return process.platform === "darwin"
        ? relative(parent.toLowerCase(), child.toLowerCase())
        : relative(parent, child);
}
function containsOrEquals(parent, child) {
    const local = layoutRelative(parent, child);
    return !isAbsolute(local) && local !== ".." && !local.startsWith(".." + sep);
}
function plannedPath(path) {
    const absolute = resolve(path);
    try {
        if (inspect(absolute)) return realpathSync(absolute);
    } catch (error) {
        throw new Error("Cannot resolve documentation path " + absolute, { cause: error });
    }
    const parent = dirname(absolute);
    if (parent === absolute) throw new Error("Unavailable filesystem root: " + absolute);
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
    if (inspect(previous)?.isSymbolicLink())
        throw new Error("Inspect recovery directory before rebuilding: " + previous);
    const saved = plannedPath(previous);
    // Staging may be a sibling of the backup under work. Never use a recovery artifact as input.
    const child = layoutRelative(recovery, staging).split(sep)[0];
    if (
        containsOrEquals(recovery, staging) &&
        reservedPrefixes.some((prefix) => child.toLowerCase().startsWith(prefix))
    )
        throw new Error("Staging overlaps a recovery artifact: " + source);
    if (containsOrEquals(assets, recovery))
        throw new Error("Recovery directory must be outside public: " + work);
    if (
        containsOrEquals(staging, recovery) ||
        containsOrEquals(staging, assets) ||
        containsOrEquals(assets, staging) ||
        containsOrEquals(saved, staging) ||
        containsOrEquals(staging, saved)
    )
        throw new Error("Staging overlaps documentation or recovery paths: " + source);
    requireDirectory(publicDir);
    requireDirectory(root);
    requireDirectory(work);
    if (lstatSync(work).dev !== lstatSync(root).dev)
        throw new Error("Recovery and public directories must be on the same filesystem");
    // A previous run may have stopped between the two renames with an older backup present.
    for (const entry of readdirSync(work, { withFileTypes: true })) {
        if (!entry.isDirectory()) continue;
        if (entry.name.toLowerCase().startsWith(recoveryPrefix))
            console.warn("Check preserved documentation backup at %s", join(work, entry.name));
        if (!entry.name.toLowerCase().startsWith(copyPrefix)) continue;
        const pending = join(work, entry.name, installedName);
        if (inspect(pending)) throw new Error("Inspect interrupted catalog replacement at " + pending);
        console.warn("Inspect leftover documentation staging directory at %s", join(work, entry.name));
    }
    for (const [dir, pattern] of [
        [publicDir, /^\.bbr-backup-/],
        [root, /^\.bbr-(previous|copy)-/]
    ]) {
        const legacy = readdirSync(dir).find((name) => pattern.test(name));
        if (legacy)
            throw new Error(
                "Recover legacy build files outside public before continuing: " + join(dir, legacy)
            );
    }
}

function prepareBackup(previous, version, installed, move) {
    if (!inspect(previous)) return false;
    try {
        validateDirectory(previous, version);
        return true;
    } catch (error) {
        if (!installed || !inspect(previous)?.isDirectory())
            throw new Error("Inspect recovery directory before rebuilding: " + previous, { cause: error });
        let quarantine;
        try {
            quarantine = mkdtempSync(join(dirname(previous), recoveryPrefix));
            move(previous, join(quarantine, "catalog"));
        } catch (failure) {
            if (quarantine && !inspect(join(quarantine, "catalog"))) cleanUp(quarantine);
            throw new AggregateError(
                [error, failure],
                "Cannot quarantine backup. Check " + previous + (quarantine ? " and " + quarantine : ""),
                { cause: error }
            );
        }
        console.warn("Preserved incomplete backup in %s: %s", quarantine, error.message);
        return false;
    }
}

function restore(previous, target, error, move, version) {
    const saved = lstatSync(previous, { bigint: true, throwIfNoEntry: false });
    try {
        move(previous, target);
    } catch (rollback) {
        // A late failure can leave the original directory fully restored at its destination.
        const current = lstatSync(target, { bigint: true, throwIfNoEntry: false });
        if (
            saved &&
            current?.isDirectory() &&
            !inspect(previous) &&
            saved.ino !== 0n &&
            current.dev === saved.dev &&
            current.ino === saved.ino
        ) {
            try {
                validateDirectory(target, version);
            } catch (invalid) {
                throw new AggregateError([error, rollback, invalid], "Check restored catalog at " + target, {
                    cause: error
                });
            }
            console.warn("Confirmed restored documentation at %s after a reported move failure", target);
            return;
        }
        throw new AggregateError(
            [error, rollback],
            "Catalog recovery needed at " + (current ? target + " or " : "") + previous,
            {
                cause: error
            }
        );
    }
    console.warn("Restored previous documentation from %s to %s", previous, target);
}

// The caller owns staging, which may be on another volume. Only rename between work and public.
export function publishVersion(source, root, version, work, move = renameSync) {
    if (typeof version !== "string" || !versionPattern.test(version))
        throw new Error("Invalid documentation version");
    const target = inside(root, version),
        previous = backupPath(work, version);
    checkLayout(root, work, source, previous);
    const installed = Boolean(inspect(target));
    if (installed) validateDirectory(target, version);
    const fallback = !installed && prepareBackup(previous, version, false, move);
    let temp;
    let keepTemp = false;
    let rollback = fallback ? previous : undefined;
    try {
        validateDirectory(source, version);
        temp = mkdtempSync(join(work, copyPrefix));
        const copy = join(temp, "catalog");
        cpSync(source, copy, {
            recursive: true,
            filter(path) {
                const item = lstatSync(path);
                if (!item.isDirectory() && !item.isFile())
                    throw new Error("Unexpected staged documentation entry: " + path);
                return true;
            }
        });
        if (installed) {
            // Keep a pre-existing, verified backup in place until the new version is installed.
            const backup = prepareBackup(previous, version, true, move);
            // The move may report a failure after the rename has taken effect.
            rollback = backup ? join(temp, installedName) : previous;
            move(target, rollback);
        }
        move(copy, target);
    } catch (error) {
        if (rollback) {
            // When rollback is inside temp, preserve it until the saved copy has left that directory.
            keepTemp = rollback !== previous;
            if (!inspect(target)) {
                restore(rollback, target, error, move, version);
            } else if (inspect(rollback)) {
                throw new Error("Check installed catalog and preserved version at " + rollback, {
                    cause: error
                });
            }
            keepTemp = false;
        }
        throw error;
    } finally {
        if (temp && !keepTemp) cleanUp(temp);
    }
    if (installed || fallback) cleanUp(previous);
}
