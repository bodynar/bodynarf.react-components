import { readFileSync, readdirSync, realpathSync, statSync } from "node:fs";
import { resolve, relative, isAbsolute, sep } from "node:path";
import { fileURLToPath } from "node:url";
export const catalogRoot = fileURLToPath(new URL("../public/ai/", import.meta.url));
export const versionPattern = /^\d+\.\d+\.\d+(?:-[a-zA-Z0-9._-]+)?(?:\+[a-zA-Z0-9._-]+)?$/;
export class CatalogError extends Error {
    name = "CatalogError";
}
export function inside(root, file) {
    const path = resolve(root, file),
        local = relative(root, path);
    if (!local || isAbsolute(local) || local === ".." || local.startsWith(".." + sep))
        throw new CatalogError("Path outside documentation directory");
    return path;
}
export function readDocument(root, file) {
    const path = inside(realpathSync(root), realpathSync(inside(root, file)));
    if (statSync(path).size > 16 * 1024 * 1024) throw new CatalogError("Documentation file too large");
    return readFileSync(path, "utf8");
}
export function isValidCatalog(catalog, version) {
    return !(
        typeof version !== "string" ||
        !versionPattern.test(version) ||
        catalog?.version !== version ||
        catalog.schema !== 1 ||
        !Array.isArray(catalog.entries) ||
        !catalog.entries.length ||
        catalog.entries.some(
            (e) =>
                typeof e?.name !== "string" ||
                !e.name.trim() ||
                typeof e.id !== "string" ||
                !/^[\w-]+$/.test(e.id) ||
                !["component", "hook", "stylesheet"].includes(e.kind)
        ) ||
        new Set(catalog.entries.map((e) => e.id)).size !== catalog.entries.length
    );
}
export function loadCatalog(version, dir = catalogRoot) {
    try {
        const available = readdirSync(dir, { withFileTypes: true })
            .filter((item) => item.isDirectory() && versionPattern.test(item.name))
            .map((item) => item.name);
        if (!available.includes(version))
            throw new CatalogError("Unknown version. Available: " + available.join(", "));
        const catalog = JSON.parse(readDocument(dir, version + "/catalog.json"));
        if (!isValidCatalog(catalog, version))
            throw new CatalogError("Invalid generated catalog. Run npm run build.");
        return catalog;
    } catch (error) {
        if (error instanceof CatalogError) throw error;
        throw new CatalogError("Generated documentation unavailable. Run npm run build.", { cause: error });
    }
}
export function patternList(manifest, version) {
    const list = manifest?.patterns;
    if (typeof version !== "string" || !versionPattern.test(version))
        throw new CatalogError("Invalid requested pattern version");
    if (manifest?.version !== version) throw new CatalogError("Pattern version mismatch. Run npm run build.");
    if (!Array.isArray(list) || !list.length)
        throw new CatalogError("Missing or empty pattern list. Run npm run build.");
    if (list.some((p) => typeof p?.id !== "string" || !/^[a-z][a-z0-9-]*$/.test(p.id)))
        throw new CatalogError("Invalid pattern id. Run npm run build.");
    if (new Set(list.map((p) => p.id)).size !== list.length)
        throw new CatalogError("Duplicate pattern id. Run npm run build.");
    return list;
}
