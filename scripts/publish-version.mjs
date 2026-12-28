import { existsSync, lstatSync, renameSync, mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { join, dirname } from "node:path";
import { inside, versionPattern } from "./load-catalog.mjs";

// The version folder is generated as a unit. Never merge removed examples into a new build.
export function publishVersion(source, root, version) {
    if (!versionPattern.test(version)) throw Error("Invalid documentation version");
    const target = inside(root, version);
    mkdirSync(root, { recursive: true });
    if (lstatSync(root).isSymbolicLink()) throw Error("Unexpected documentation root");
    if (!existsSync(target)) {
        renameSync(source, target);
        return;
    }
    if (!lstatSync(target).isDirectory() || !existsSync(join(target, "catalog.json")))
        throw Error("Refusing to replace unrecognised documentation directory");
    const backup = mkdtempSync(join(dirname(root), ".bbr-backup-"));
    const previous = join(backup, "previous");
    let installed = false;
    try {
        renameSync(target, previous);
        renameSync(source, target);
        installed = true;
    } catch (error) {
        if (existsSync(previous)) renameSync(previous, target);
        throw error;
    } finally {
        if (installed || !existsSync(previous)) rmSync(backup, { recursive: true, force: true, maxRetries: 3 });
    }
}
