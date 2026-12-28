import { readFileSync, readdirSync, existsSync } from "node:fs";
import { mapProse } from "./document-links.mjs";
import { inside } from "./load-catalog.mjs";
import { dirname, resolve } from "node:path";
import { isDeepStrictEqual } from "node:util";

function validAsset(key, item) {
    return (
        typeof item?.id === "string" &&
        /^[\w-]+$/.test(item.id) &&
        item.path === key + "/" + item.id + (key === "examples" ? ".tsx" : ".md")
    );
}
export function readRecord(file) {
    const text = readFileSync(file, "utf8");
    let data;
    try {
        data = JSON.parse(text);
    } catch (cause) {
        throw Error(file + ": invalid JSON syntax", { cause });
    }
    if (!data || typeof data !== "object" || Array.isArray(data))
        throw new TypeError(file + ": expected a JSON object");
    return data;
}
export function checkEntry(entry, expected, version) {
    const file = "catalog.json/" + entry.name;
    if (entry.version !== version || entry.schema !== 1) throw Error(file + ": incompatible version or schema");
    if (
        !entry.purpose ||
        !["component", "stylesheet", "hook"].includes(entry.kind) ||
        ["examples", "patterns"].some(
            (key) =>
                entry[key] !== undefined &&
                (!Array.isArray(entry[key]) || entry[key].some((item) => !validAsset(key, item)))
        ) ||
        !entry.importStatement ||
        !Array.isArray(entry.related) ||
        !Array.isArray(entry.accessibility) ||
        !Array.isArray(entry.constraints)
    )
        throw Error(file + ": incomplete catalog record");
    if (
        !expected ||
        entry.exportName !== expected.exportName ||
        entry.importStatement !== expected.importStatement
    )
        throw Error(file + ": unknown export or invalid import");
    for (const key of ["properties", "parts", "signatures", "constraints", "classes"]) {
        if (!isDeepStrictEqual(entry[key], expected[key])) throw Error(file + ": stale " + key);
    }
}

export function checkLinks(file, text, exists = existsSync, root = dirname(file)) {
    mapProse(text, (part) => {
        for (const [, angle, bare] of part.matchAll(
            /\]\(\s*(?:<([^>\r\n]+)>|([^<>\s)]+))(?:\s+"[^"]*")?\s*\)/g
        )) {
            const target = angle ?? bare;
            if (/^(https?:|mailto:|#)/.test(target)) continue;
            let path;
            try {
                path = decodeURIComponent(target.split(/[?#]/, 1)[0]);
            } catch {
                throw Error(file + ": invalid encoded link " + target);
            }
            if (!path) continue;
            const resolved = inside(root, resolve(dirname(file), path));
            if (!exists(resolved)) throw Error(file + ": broken link " + target);
        }
        return part;
    });
}

// Match the spelling that will be served on Linux even on case-insensitive development drives.
export function indexedFiles(root) {
    let paths;
    return (path) => {
        if (!paths) {
            let items;
            try {
                items = readdirSync(root, { recursive: true, withFileTypes: true });
            } catch (cause) {
                throw Error("Cannot index documentation files in " + root, { cause });
            }
            paths = new Set(
                items.filter((entry) => entry.isFile()).map((entry) => resolve(entry.parentPath, entry.name))
            );
        }
        return paths.has(resolve(path));
    };
}
export function verify(out, entries, version, components, symbols, root = "public") {
    const exists = indexedFiles(root);
    const read = (file) => readFileSync(file, "utf8");
    const catalog = readRecord(out + "/catalog.json");
    const expected = JSON.parse(JSON.stringify(entries));
    if (
        catalog.schema !== 1 ||
        catalog.version !== version ||
        !Array.isArray(catalog.entries) ||
        catalog.entries.length !== entries.length
    )
        throw Error(out + "/catalog.json: incompatible catalog");
    for (const entry of catalog.entries)
        if (typeof entry?.id !== "string" || !/^[\w-]+$/.test(entry.id))
            throw Error("Invalid catalog id: " + entry?.id);
    if (new Set(catalog.entries.map((e) => e.id)).size !== entries.length)
        throw Error(out + "/catalog.json: duplicate id");
    const byName = new Map(expected.map((item) => [item.name, item]));
    const byComponent = new Map(components.map((item) => [item.name, item]));
    for (const e of catalog.entries) {
        if (byName.get(e.name)?.id !== e.id) throw Error("Invalid catalog id: " + e.id);
        checkEntry(e, byName.get(e.name), version);
        if (e.exportName && !symbols.has(e.exportName))
            throw Error(out + "/catalog.json: missing export " + e.name);
        const api = byComponent.get(e.name);
        if (api && !isDeepStrictEqual(JSON.parse(JSON.stringify(api.properties ?? [])), e.properties ?? []))
            throw Error(e.name + ": API mismatch");
        const file = out + "/" + (e.kind === "hook" ? "hooks" : "components") + "/" + e.id + ".md";
        const text = read(file);
        if (!text.includes(e.importStatement) || !text.startsWith("# " + e.name + " · " + version + "\n"))
            throw Error(file + ": invalid import or version");
        checkLinks(file, text, exists, root);
        for (const item of [...(e.examples ?? []), ...(e.patterns ?? [])]) {
            const path = inside(out, item.path);
            if (!exists(path)) throw Error(path + ": missing linked file");
            if (item.path.endsWith(".md")) checkLinks(path, read(path), exists, root);
        }
    }
    const tokens = readRecord(out + "/tokens.json");
    if (
        tokens.version !== version ||
        tokens.schema !== 1 ||
        !tokens.tokens ||
        typeof tokens.tokens !== "object" ||
        Array.isArray(tokens.tokens) ||
        !Object.keys(tokens.tokens).length
    )
        throw Error(out + "/tokens.json: invalid tokens");
    for (const file of [root + "/llms.txt", root + "/llms-full.txt", out + "/migration.md", out + "/readme.md"])
        checkLinks(file, read(file), exists, root);
    console.log("Verified catalog, imports and links:", catalog.entries.length);
}
