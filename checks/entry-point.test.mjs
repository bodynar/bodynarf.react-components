import test from "node:test";
import assert from "node:assert/strict";
import { isEntryPoint } from "../scripts/entry-point.mjs";
test("handles Node versions with and without import.meta.main", () => {
    const { filename } = import.meta;
    assert.equal(isEntryPoint({ main: false, filename }, filename), false);
    assert.equal(isEntryPoint({ filename }, filename), true);
    assert.equal(isEntryPoint({}, filename), false);
    assert.equal(isEntryPoint({ filename }, filename + ".absent"), false);
});
