import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync } from "node:fs";
import { loadCatalog } from "../scripts/load-catalog.mjs";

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
    assert.ok(JSON.parse(readFileSync(path + "tokens.json")).tokens["--bbr-black"]);
});
test("preserves the migration anchor with the published filename", () => {
    const readme = readFileSync("public/ai/" + version + "/readme.md", "utf8");
    assert.ok(readme.includes("](migration.md#1-install-and-build)"));
    assert.ok(!readme.includes("](MIGRATION.md"));
});
