import { publishVersion } from "../scripts/publish-version.mjs";
import { renameSync, readFileSync, mkdtempSync, mkdirSync, writeFileSync, existsSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { validatePatterns } from "../scripts/patterns.mjs";
import { inside, loadCatalog, patternList } from "../scripts/load-catalog.mjs";
import { test } from "node:test";
import assert from "node:assert/strict";
import { checkLinks, checkEntry, readRecord, indexedFiles } from "../scripts/verify.mjs";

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
    assert.throws(
        () => verify({ ...entry, properties: [{ name: "stale" }] }),
        /catalog\.json.*stale properties/
    );
    for (const path of [
        "",
        "../button.tsx",
        resolve("examples/button.tsx"),
        "examples/.",
        "examples/other.tsx"
    ]) {
        assert.throws(() => verify({ ...entry, examples: [{ id: "button", path }] }), /incomplete/);
    }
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
    checkLinks(
        "file.md",
        "[here](#section) [remote](https://example.org) [ok](page.md?x=1#test) [self](?key=value)",
        (file) => file.endsWith("page.md")
    );
    const item = {
        id: "test",
        title: "Test",
        related: ["Button"],
        data: "Test",
        usage: "Click",
        states: "None"
    };
    const names = new Set(["Button"]);
    for (const manifest of [{ patterns: [item] }, { version: "2.0.0", patterns: [item, item] }])
        assert.throws(() => patternList(manifest, "2.0.0"), /Invalid generated patterns/);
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
    const previous = JSON.stringify({ version: "2.0.0", revision: "old" });
    writeFileSync(join(target, "catalog.json"), previous);
    writeFileSync(join(source, "catalog.json"), JSON.stringify({ version: "2.0.0", revision: "new" }));
    writeFileSync(join(target, "obsolete.tsx"), "");
    const adjacent = join(root, "ai", "1.9.0");
    mkdirSync(adjacent);
    writeFileSync(join(adjacent, "obsolete.tsx"), "keep");
    const backup = join(root, "ai", ".bbr-previous-2.0.0");
    renameSync(target, backup);
    assert.throws(() => publishVersion(join(root, "missing"), join(root, "ai"), "2.0.0"), /ENOENT/);
    assert.ok(existsSync(join(target, "obsolete.tsx")));
    assert.equal(readFileSync(join(target, "catalog.json"), "utf8"), previous);
    assert.ok(!existsSync(backup));
    publishVersion(source, join(root, "ai"), "2.0.0");
    assert.ok(!existsSync(join(target, "obsolete.tsx")));
    assert.equal(readFileSync(join(adjacent, "obsolete.tsx"), "utf8"), "keep");
    assert.ok(!existsSync(backup));
});
test("corrupt JSON diagnostics identify the affected file", (t) => {
    const dir = mkdtempSync(join(tmpdir(), "bbr-json-"));
    t.after(() => rmSync(dir, { recursive: true, force: true }));
    const file = join(dir, "tokens.json");
    for (const data of ["null", "[]", "{"]) {
        writeFileSync(file, data);
        assert.throws(() => readRecord(file), /tokens\.json: invalid JSON/);
    }
});
test("installs a verified tree from the system temp area into the workspace", (t) => {
    const source = mkdtempSync(join(tmpdir(), "bbr-staged-"));
    t.after(() => rmSync(source, { recursive: true, force: true }));
    const dir = mkdtempSync(resolve("node_modules", ".bbr-verify-"));
    t.after(() => rmSync(dir, { recursive: true, force: true }));
    const data = JSON.stringify({ version: "2.0.0" });
    writeFileSync(join(source, "catalog.json"), data);
    publishVersion(source, dir, "2.0.0");
    assert.equal(readFileSync(join(dir, "2.0.0", "catalog.json"), "utf8"), data);
});
test("rejects a null catalog and mismatched recovery directory", (t) => {
    const root = mkdtempSync(join(tmpdir(), "bbr-catalog-"));
    t.after(() => rmSync(root, { recursive: true, force: true }));
    const target = join(root, "2.0.0");
    mkdirSync(target);
    writeFileSync(join(target, "catalog.json"), "null");
    assert.throws(() => loadCatalog("2.0.0", root), { name: "CatalogError" });
    const backup = join(root, ".bbr-previous-2.0.0");
    mkdirSync(backup);
    writeFileSync(join(backup, "catalog.json"), '{"version":"1.0.0"}');
    assert.throws(() => publishVersion(join(root, "unused"), root, "2.0.0"), /unrecognised/);
    assert.ok(existsSync(join(backup, "catalog.json")));
});
test("checks link spelling and case even on Windows", (t) => {
    const root = mkdtempSync(join(tmpdir(), "bbr-links-"));
    t.after(() => rmSync(root, { recursive: true, force: true }));
    const file = join(root, "readme.md");
    writeFileSync(join(root, "migration.md"), "");
    const exists = indexedFiles(root);
    checkLinks(file, "[guide](./migration.md#1-install-and-build)", exists);
    assert.throws(
        () => checkLinks(file, "[guide](MIGRATION.md#1-install-and-build)", exists),
        /broken link MIGRATION/
    );
});
