import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync, readdirSync } from "node:fs";
import { mapProse, normalizeMigrationLinks } from "../scripts/document-links.mjs";
import { loadCatalog } from "../scripts/load-catalog.mjs";

function inlineMigrationLinks(text) {
    const links = [];
    mapProse(text, (prose) => {
        for (const match of prose.matchAll(/\]\(\s*<?(?:\.\/)?(migration\.md)(?=[?#\s>)])/gi)) {
            const start = match.index + match[0].length;
            let end = start,
                depth = 0;
            while (end < prose.length && !/[\s>]/.test(prose[end])) {
                const c = prose[end];
                if (c === ")" && !depth) break;
                if (c === "(") depth++;
                if (c === ")") depth--;
                end++;
            }
            links.push([match[1], prose.slice(start, end)]);
        }
        return prose;
    });
    return links;
}
test("checks migration link spelling and suffixes outside code samples", () => {
    const input = [
        "[a](<./MIGRATION.MD#build>)",
        "[b](Migration.md?test=1)",
        "[c](migration.md#a(b)c)",
        "`[c](MIGRATION.md)`",
        "~~~",
        "[d](MIGRATION.md)",
        "~~~"
    ].join("\n");
    assert.deepEqual(inlineMigrationLinks(normalizeMigrationLinks(input)), [
        ["migration.md", "#build"],
        ["migration.md", "?test=1"],
        ["migration.md", "#a(b)c"]
    ]);
});
test("migration links preserve fragments and normalize only the local file name", () => {
    const links = [
        "[Guide](MIGRATION.md)",
        '[Build](./MIGRATION.md#build "Setup")',
        "[guide]: MIGRATION.md#install",
        "[guide]:\n  MIGRATION.md#install",
        "<a href=MIGRATION.md>Guide</a>",
        '<a href="./MIGRATION.md#intro">Intro</a>'
    ];
    const unchanged = [
        "See MIGRATION.md for details.",
        "Example: `[Guide](MIGRATION.md)`.",
        "```md\n[Guide](MIGRATION.md)\n````",
        "~~~\n<a href=MIGRATION.md>Guide</a>\n~~~",
        "[Other](https://example.org/MIGRATION.md)",
        "[Another](MIGRATION.md.bak)",
        "`a``[Guide](MIGRATION.md)`",
        "``a```[Guide](MIGRATION.md)``",
        "[Nested](docs/MIGRATION.md)"
    ];
    assert.equal(
        normalizeMigrationLinks("[Guide](<./MIGRATION.MD#build>)"),
        "[Guide](<./migration.md#build>)"
    );
    const input = [...links, ...unchanged].join("\n");
    const expected = [...links.map((link) => link.replace("MIGRATION.md", "migration.md")), ...unchanged];
    assert.equal(normalizeMigrationLinks(input), expected.join("\n"));
});

const dir = "node_modules/@bodynarf/react.components/";
const { version } = JSON.parse(readFileSync(dir + "package.json"));
test("versioned public data and associations", () => {
    const available = new Set(readdirSync("public/ai"));
    let patch = 0;
    while (available.has("0.0." + patch)) patch++;
    assert.throws(() => loadCatalog("0.0." + patch), /Unknown version.*Available/);
    const { entries } = loadCatalog(version);
    assert.equal(new Set(entries.map((e) => e.id)).size, entries.length);
    for (const entry of entries) {
        assert.ok(
            entry.version === version &&
                entry.schema === 1 &&
                entry.purpose &&
                Array.isArray(entry.accessibility) &&
                entry.accessibility.length
        );
        if (entry.kind !== "stylesheet") assert.ok(entry.importStatement?.includes(entry.exportName));
    }
    assert.ok(entries.find((e) => e.name === "ComplexTable")?.related.includes("useComplexTable"));
    assert.ok(entries.find((e) => e.name === "useComplexTable")?.signatures?.length);
    const path = "public/ai/" + version + "/";
    assert.deepEqual(readFileSync(path + "migration.md"), readFileSync(dir + "MIGRATION.md"));
    // Windows resolves both spellings, but GitHub Pages serves the lowercase file.
    const readme = readFileSync(path + "readme.md", "utf8");
    const source = readFileSync(dir + "readme.md", "utf8");
    assert.equal(readme, normalizeMigrationLinks(source));
    const expected = inlineMigrationLinks(source).map(([, suffix]) => ["migration.md", suffix]);
    assert.deepEqual(
        inlineMigrationLinks(readme),
        expected,
        "Published README migration targets and fragments"
    );
    assert.ok(JSON.parse(readFileSync(path + "tokens.json")).tokens["--bbr-black"]);
});
test("escaped backticks in prose do not hide links or start a code span", () => {
    const link = "[Guide](MIGRATION.md)";
    const tick = "`";
    const slash = "\\";
    const escaped = slash + tick + link + slash + tick;
    assert.equal(normalizeMigrationLinks(escaped), escaped.replace("MIGRATION", "migration"));
    for (const sample of [
        slash + slash + tick + link + tick,
        slash + tick + tick + link + tick,
        tick + link + slash + tick
    ])
        assert.equal(normalizeMigrationLinks(sample), sample, JSON.stringify(sample));
});

test("a blank line ends inline code without changing line endings", () => {
    const link = "[Guide](MIGRATION.md)";
    for (const newline of ["\n", "\r\n"]) {
        const text = ["` literal", "  ", link, "", "literal `"].join(newline);
        assert.equal(normalizeMigrationLinks(text), text.replace("MIGRATION", "migration"));
        const inline = ["` literal", link, "literal `"].join(newline);
        assert.equal(normalizeMigrationLinks(inline), inline);
    }
});
