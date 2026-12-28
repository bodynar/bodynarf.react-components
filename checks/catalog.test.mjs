import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync } from "node:fs";
import { normalizeMigrationLinks } from "../scripts/catalog.mjs";
import { loadCatalog } from "../scripts/load-catalog.mjs";

test("migration links preserve fragments and normalize only the local file name", () => {
    const links = [
        "[Guide](MIGRATION.md)",
        '[Build](./MIGRATION.md#build "Setup")',
        "[guide]: MIGRATION.md#install",
        '<a href="./MIGRATION.md#intro">Intro</a>'
    ];
    const unchanged = [
        "See MIGRATION.md for details.",
        "[Other](https://example.org/MIGRATION.md)",
        "[Another](MIGRATION.md.bak)",
        "[Nested](docs/MIGRATION.md)"
    ];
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
    assert.doesNotMatch(readme, /\]\((?:\.\/)?MIGRATION\.md\b/);
    const source = readFileSync(dir + "readme.md", "utf8");
    for (const [link] of source.matchAll(/\]\((?:\.\/)?MIGRATION\.md(?:#[^)]*)?\)/g)) {
        assert.ok(readme.includes(link.replace("MIGRATION.md", "migration.md")), link);
    }
    assert.ok(JSON.parse(readFileSync(path + "tokens.json")).tokens["--bbr-black"]);
});
test("preserves the migration anchor with the published filename", () => {
    const readme = readFileSync("public/ai/" + version + "/readme.md", "utf8");
    assert.ok(readme.includes("](migration.md#1-install-and-build)"));
    assert.ok(!readme.includes("](MIGRATION.md"));
});
