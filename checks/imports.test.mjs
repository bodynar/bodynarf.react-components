import ts from "typescript";
import test from "node:test";
import assert from "node:assert/strict";
import { checkImports } from "./check-imports.mjs";
test("reviewed examples can use only approved static imports", () => {
    const check = (text) =>
        checkImports(ts.createSourceFile("example.tsx", text, ts.ScriptTarget.Latest, true), "example");
    check('import {useState} from "react"; import {Button} from "@bodynarf/react.components";');
    for (const source of [
        'export * from "other"',
        'import mod = require("react")',
        "function f(){ return import /* comment */ (path) }",
        'const x = require("other")',
        "const load = require;"
    ])
        assert.throws(() => check(source), /dependency/);
});
