import { validatePatterns } from "../scripts/patterns.mjs";
import { inside, loadCatalog } from "../scripts/load-catalog.mjs";
import { test } from "node:test";
import assert from "node:assert/strict";
import { checkLinks, checkEntry } from "../scripts/verify.mjs";

test("rejects stale props, incompatible versions, wrong imports and broken links", () => {
    const entry = {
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
    assert.throws(() => verify({ ...entry, properties: [{ name: "stale" }] }), /catalog.json.*stale properties/);
    assert.throws(() => verify({ ...entry, version: "1.0.0" }), /catalog.json.*version/);
    assert.throws(() => verify({ ...entry, importStatement: "wrong" }), /catalog.json.*import/);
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
        [item, item],
        [{ ...item, id: "../test" }],
        [{ ...item, related: ["Missing"] }],
        [{ ...item, title: "" }]
    ])
        assert.throws(() => validatePatterns(rows, names));
});
