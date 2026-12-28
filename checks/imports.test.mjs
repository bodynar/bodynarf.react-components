import ts from "typescript";
import test from "node:test";
import assert from "node:assert/strict";
import { checkImports } from "./check-imports.mjs";
test("reviewed examples can use only approved static imports", () => {
    const check = (text) =>
        checkImports(ts.createSourceFile("example.tsx", text, ts.ScriptTarget.Latest, true), "example");
    check('import {useState} from "react"; import {Button} from "@bodynarf/react.components";');
    check(
        'import {createRoot} from "react-dom/client"; import {Button} from "@bodynarf/react.components/components/button";'
    );
    check('const flags = {require: true}; if(flags.require) console.log("ok")');
    check("const require = true; const x = {require};");
    check('import {useState as require} from "react"; const alias = require;');
    check(
        "interface Example {require(): void}; class Flags { get require(){return true;} }; enum Mode {require}"
    );
    for (const source of [
        'module.require("fs")',
        'process.mainModule.require("fs")',
        'module["require"]("fs")',
        "const read = module.require;",
        'const require=process.getBuiltinModule("module").createRequire(import.meta.url);require("fs");',
        'function run(require: Function){(require)("fs")}',
        "function f(require: boolean){return require}; const load = require;",
        "const x = {require};",
        'export * from "other"',
        '/// <reference path="local.ts" />',
        '/// <reference types="node" />',
        '/// <reference lib="esnext" />',
        'import "@bodynarf/react.components/unknown"',
        'declare const require: (id:string)=>unknown; require("other");',
        'declare module "hidden" {}',
        'type X = import("other").T',
        'const x = import("other")',
        'import mod = require("react")',
        "function f(){ return import /* comment */ (path) }",
        'const x = require("other")',
        "const load = require;"
    ])
        assert.throws(() => check(source), /dependency/, source);
});
