import { publishVersion } from "../scripts/publish-version.mjs";
import { mkdtempSync, mkdirSync, writeFileSync, existsSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { validatePatterns } from "../scripts/patterns.mjs";
import { inside, loadCatalog } from "../scripts/load-catalog.mjs";
import { test } from "node:test";
import assert from "node:assert/strict";
import { checkLinks, checkEntry } from "../scripts/verify.mjs";

test("rejects stale props, incompatible versions, wrong imports and broken links", () => {
    const entry = {
        kind: "component",
        name: "Button",
        purpose: "Run",
        version: "2.0.0",
        schema: 1,
        importStatement: "import {Button} from 'package';",
        properties: [{ name: "caption" }],
        constraints: [],
        accessibility: [],
        related: []
    };
    const verify = (e) => checkEntry(e, entry, entry.version);
    verify(entry);
    for (const invalid of [{ kind: "typo" }, { patterns: {} }, { examples: [{}] }])
        assert.throws(() => verify({ ...entry, ...invalid }), /incomplete/);
    assert.throws(() => checkLinks("file.md", "[bad](%ZZ)", () => true), /invalid encoded link/);
    assert.equal(inside("root", "file"), resolve("root", "file"));
    assert.throws(() => verify({ ...entry, properties: [{ name: "stale" }] }), /catalog\.json.*stale properties/);
    assert.throws(() => verify({ ...entry, version: "1.0.0" }), /catalog\.json.*version/);
    assert.throws(() => verify({ ...entry, importStatement: "wrong" }), /catalog\.json.*import/);
    assert.throws(
        () => checkLinks("file.md", "[missing](other.md)", () => false),
        /file.md.*broken link other.md/
    );
});
test("confines generated links and files to their roots", () => {
    assert.throws(() => inside("root", "../secret"), /outside/);
    assert.throws(() => loadCatalog("../2.0.0"), /Unknown version/);
    assert.throws(() => checkLinks("file.md", '[test](../escape.md "example")', () => true), /outside/);
    checkLinks("file.md", "[here](#section) [remote](https://example.org) [ok](page.md)", (file) =>
        file.endsWith("page.md")
    );
    const item = { id: "test", title: "Test", related: ["Button"], data: "Test", usage: "Click", states: "None" };
    const names = new Set(["Button"]);
    validatePatterns([item], names);
    for (const rows of [
        [],
        [item, { ...item }],
        [{ ...item, id: "../test" }],
        [{ ...item, related: ["Missing"] }],
        [{ ...item, title: "" }]
    ])
        assert.throws(() => validatePatterns(rows, names), /pattern|unknown export/i, JSON.stringify(rows));
});
test("rebuild removes stale generated examples only in the selected version and restores a failed swap", (t) => {
    const root = mkdtempSync(join(tmpdir(), "bbr-version-"));
    t.after(() => rmSync(root, { recursive: true, force: true }));
    const target = join(root, "ai", "2.0.0");
    const source = join(root, "new");
    mkdirSync(target, { recursive: true });
    mkdirSync(source);
    writeFileSync(join(target, "catalog.json"), "{}");
    writeFileSync(join(source, "catalog.json"), "{}");
    writeFileSync(join(target, "obsolete.tsx"), "");
    writeFileSync(join(root, "ai", "keep"), "");
    assert.throws(() => publishVersion(join(root, "missing"), join(root, "ai"), "2.0.0"), /ENOENT/);
    assert.ok(existsSync(join(target, "obsolete.tsx")));
    publishVersion(source, join(root, "ai"), "2.0.0");
    assert.ok(!existsSync(join(target, "obsolete.tsx")));
    assert.ok(existsSync(join(root, "ai", "keep")));
});
