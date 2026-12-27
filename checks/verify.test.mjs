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
    const verify = (e) => checkEntry(e, entry, "2.0.0");
    verify(entry);
    assert.throws(() => verify({ ...entry, properties: [{ name: "stale" }] }), /catalog.json.*stale properties/);
    assert.throws(() => verify({ ...entry, version: "1.0.0" }), /catalog.json.*version/);
    assert.throws(() => verify({ ...entry, importStatement: "wrong" }), /catalog.json.*import/);
    assert.throws(() => checkLinks("file.md", "[missing](other.md)", () => false), /file.md.*broken link other.md/);
});
