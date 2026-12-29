import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync } from "node:fs";
import { normalizeMigrationLinks } from "../scripts/document-links.mjs";
import { loadCatalog } from "../scripts/load-catalog.mjs";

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
    assert.equal(normalizeMigrationLinks("[Guide](<./MIGRATION.MD#build>)"), "[Guide](<./migration.md#build>)");
    const input = [...links, ...unchanged].join("\n");
    const expected = [...links.map((link) => link.replace("MIGRATION.md", "migration.md")), ...unchanged];
    assert.equal(normalizeMigrationLinks(input), expected.join("\n"));
});

const dir = "node_modules/@bodynarf/react.components/";
const { version } = JSON.parse(readFileSync(dir + "package.json"));
test("versioned public data and associations", () => {
    assert.throws(() => loadCatalog("0.0.0"), /Unknown version.*Available/);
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
    assert.doesNotMatch(readme, /\]\(\s*<?(?:\.\/)?MIGRATION\.md(?=[#?)>\s])/);
    for (const [, suffix] of source.matchAll(/\]\((?:\.\/)?MIGRATION\.md([#?][^\s)]*)?(?=[\s)])/gi)) {
        assert.ok(
            readme.includes("migration.md" + (suffix ?? "") + ")") ||
                readme.includes("migration.md" + (suffix ?? "") + " "),
            suffix
        );
    }
    assert.ok(JSON.parse(readFileSync(path + "tokens.json")).tokens["--bbr-black"]);
});
