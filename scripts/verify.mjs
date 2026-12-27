import { readFileSync, existsSync } from "node:fs";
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
    if (!expected || entry.exportName !== expected.exportName || entry.importStatement !== expected.importStatement)
        throw Error(file + ": unknown export or invalid import");
    for (const key of ["properties", "parts", "signatures", "constraints", "classes"]) {
        if (!isDeepStrictEqual(entry[key], expected[key])) throw Error(file + ": stale " + key);
    }
}

export function checkLinks(file, text, exists = existsSync) {
    for (const [, target] of text.matchAll(/\]\(([^)\s]+)\)/g)) {
        if (/^(https?:|mailto:|#)/.test(target)) continue;
        const path = target.split("#")[0];
        if (!exists(resolve(dirname(file), path))) throw Error(file + ": broken link " + target);
    }
}

export function verify(out, entries, version, components, symbols) {
    const read = (file) => readFileSync(file, "utf8");
    const catalog = JSON.parse(read(out + "/catalog.json"));
    const expected = JSON.parse(JSON.stringify(entries));
    if (catalog.schema !== 1 || catalog.version !== version || catalog.entries.length !== entries.length)
        throw Error(out + "/catalog.json: incompatible catalog");
    if (new Set(catalog.entries.map((e) => e.id)).size !== entries.length)
        throw Error(out + "/catalog.json: duplicate id");
    for (const e of catalog.entries) {
        checkEntry(
            e,
            expected.find((x) => x.name === e.name),
            version
        );
        if (e.exportName && !symbols.has(e.exportName)) throw Error(out + "/catalog.json: missing export " + e.name);
        const api = components.find((c) => c.name === e.name);
        if (api && JSON.stringify(api.properties) !== JSON.stringify(e.properties))
            throw Error(e.name + ": API mismatch");
        const file = out + "/" + (e.kind === "hook" ? "hooks" : "components") + "/" + e.id + ".md";
        const text = read(file);
        if (!text.includes(e.importStatement) || !text.includes(version))
            throw Error(file + ": invalid import or version");
        checkLinks(file, text);
        for (const item of [...(e.examples ?? []), ...(e.patterns ?? [])]) {
            const path = out + "/" + item.path;
            if (!existsSync(path)) throw Error(path + ": missing linked file");
            if (item.path.endsWith(".md")) checkLinks(path, read(path));
        }
    }
    const tokens = JSON.parse(read(out + "/tokens.json"));
    if (tokens.version !== version || tokens.schema !== 1 || !Object.keys(tokens.tokens).length)
        throw Error(out + "/tokens.json: invalid tokens");
    for (const file of ["public/llms.txt", "public/llms-full.txt", out + "/migration.md", out + "/readme.md"])
        checkLinks(file, read(file));
    console.log("Verified catalog, imports and links:", catalog.entries.length);
}
