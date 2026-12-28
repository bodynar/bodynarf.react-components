import { readFileSync, existsSync } from "node:fs";
import { inside } from "./load-catalog.mjs";
import { dirname, resolve } from "node:path";
import { isDeepStrictEqual } from "node:util";

export function checkEntry(entry, expected, version) {
    const file = "catalog.json/" + entry.name;
    if (entry.version !== version || entry.schema !== 1) throw Error(file + ": incompatible version or schema");
    if (
        !entry.purpose ||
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
    for (const [, target] of text.matchAll(/\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g)) {
        if (/^(https?:|mailto:|#)/.test(target)) continue;
        const path = decodeURIComponent(target.split("#")[0]);
        inside(resolve(root), resolve(dirname(file), path));
        if (!exists(resolve(dirname(file), path))) throw Error(file + ": broken link " + target);
    }
}

export function verify(out, entries, version, components, symbols, root = "public") {
    const read = (file) => readFileSync(file, "utf8");
    const catalog = JSON.parse(read(out + "/catalog.json"));
    const expected = JSON.parse(JSON.stringify(entries));
    if (
        catalog.schema !== 1 ||
        catalog.version !== version ||
        !Array.isArray(catalog.entries) ||
        catalog.entries.length !== entries.length
    )
        throw Error(out + "/catalog.json: incompatible catalog");
    if (new Set(catalog.entries.map((e) => e.id)).size !== entries.length)
        throw Error(out + "/catalog.json: duplicate id");
    const byName = new Map(expected.map((item) => [item.name, item]));
    const byComponent = new Map(components.map((item) => [item.name, item]));
    for (const e of catalog.entries) {
        if (!/^[\w-]+$/.test(e.id) || byName.get(e.name)?.id !== e.id) throw Error("Invalid catalog id: " + e.id);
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
        checkLinks(file, text, existsSync, root);
        for (const item of [...(e.examples ?? []), ...(e.patterns ?? [])]) {
            const path = inside(out, item.path);
            if (!existsSync(path)) throw Error(path + ": missing linked file");
            if (item.path.endsWith(".md")) checkLinks(path, read(path), existsSync, root);
        }
    }
    const tokens = JSON.parse(read(out + "/tokens.json"));
    if (tokens.version !== version || tokens.schema !== 1 || !Object.keys(tokens.tokens).length)
        throw Error(out + "/tokens.json: invalid tokens");
    for (const file of [root + "/llms.txt", root + "/llms-full.txt", out + "/migration.md", out + "/readme.md"])
        checkLinks(file, read(file), existsSync, root);
    console.log("Verified catalog, imports and links:", catalog.entries.length);
}
