import { readFileSync, mkdirSync, writeFileSync } from "node:fs";
import { standalone } from "../checks/standalone.mjs";
import { patternActions } from "../checks/patterns.mjs";
export function validatePatterns(patterns, entries) {
    const ids = new Set();
    if (!Array.isArray(patterns) || !patterns.length) throw Error("Missing usage patterns");
    for (const p of patterns) {
        if (
            !p ||
            !["id", "title", "data", "usage", "states"].every((k) => typeof p[k] === "string" && p[k].trim()) ||
            !/^[a-z][a-z0-9-]*$/.test(p.id) ||
            ids.has(p.id) ||
            !Array.isArray(p.related) ||
            !p.related.length ||
            new Set(p.related).size !== p.related.length
        )
            throw Error("Invalid pattern: " + p?.id);
        ids.add(p.id);
        for (const name of p.related) if (!entries.has(name)) throw Error(p.id + " unknown export " + name);
    }
}
export async function publishPatterns(out, entries, version) {
    const patterns = JSON.parse(readFileSync(new URL("../patterns/index.json", import.meta.url)));
    const byName = new Map(entries.map((e) => [e.name, e]));
    validatePatterns(patterns, byName);
    const files = Object.fromEntries(
        patterns.map((p) => [p.id, readFileSync(new URL("../patterns/" + p.id + ".tsx", import.meta.url), "utf8")])
    );
    await standalone(files, patternActions);
    for (const entry of entries) delete entry.patterns;
    mkdirSync(out + "/patterns", { recursive: true });
    for (const pattern of patterns) {
        const { id, title, related, data, usage, states } = pattern;
        const path = "patterns/" + id + ".md";
        const text = [
            "# " + title + " · " + version,
            "",
            related.join(", "),
            "",
            "## Sample data",
            "",
            data,
            "",
            "## Usage and common mistakes",
            "",
            usage,
            "",
            "## Loading, empty and error states",
            "",
            states,
            "",
            "## Accessibility and small screens",
            "",
            "Keep the tab order consistent with the reading order. Label controls, announce updates and allow wide content to scroll locally.",
            "",
            "[Run the TSX example](" + id + ".tsx)",
            ""
        ].join("\n");
        writeFileSync(out + "/" + path, text);
        writeFileSync(out + "/patterns/" + id + ".tsx", files[id]);
        for (const name of related) {
            const entry = byName.get(name);
            if (!entry) throw Error(id + " unknown export " + name);
            (entry.patterns ??= []).push({ id, title, path });
        }
    }
    writeFileSync(out + "/patterns/index.json", JSON.stringify({ version, patterns }, null, 2));
}
