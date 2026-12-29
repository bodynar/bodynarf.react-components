import ts from "typescript";
import test from "node:test";
import assert from "node:assert/strict";
import { checkImports } from "./check-imports.mjs";
const check = (text) =>
    checkImports(ts.createSourceFile("./example.tsx", text, ts.ScriptTarget.Latest, true), "example");
test("allows ordinary bindings, JSX names and browser feature tests", () => {
    check("const view = <Foo window={true} eval={false} />;");
    check("const available = typeof window !== 'undefined' && window.innerWidth;");
    check("const window = {label:'local'}; const flag = window;");
    check('import {useState} from "react"; import {Button} from "@bodynarf/react.components";');
    check(
        'import {createRoot} from "react-dom/client"; import {Button} from "@bodynarf/react.components/components/button";'
    );
    check('const flags = {require: true}; if(flags.require) console.log("ok")');
    check("const flags = {require: true}; const disabled = !flags.require;");
    check("const flags = {require: true}; const view = <button disabled={flags.require} />;");
    check("const require = true; const x = {require};");
    check('import {useState as require} from "react"; const alias = require;');
    check(
        "interface Example {require(): void}; class Flags { get require(){return true;} }; enum Mode {require}"
    );
    check("const value = window.innerWidth;");
    check("rows.filter((row, i, self) => self.indexOf(row) === i)");
    check('const key = "name"; const { [key]: title } = { name: "Ada" };');
});
test("rejects unapproved static modules and external references", () => {
    assert.throws(() => check('export * from "other"'), /Unexpected dependency .*"other"/);
    assert.throws(
        () => check('import "@bodynarf/react.components/unknown"'),
        /Unexpected dependency .*components\/unknown/
    );
    for (const ref of ['path="local.ts"', 'types="node"', 'lib="esnext"']) {
        assert.throws(() => check("/// <reference " + ref + " />"), /Unexpected reference dependency/, ref);
    }
});
test("rejects dynamic loading, constructed functions and Node globals", () => {
    for (const source of [
        "const build = obj.constructor.constructor;",
        'const build = obj["constructor"];',
        "const { constructor: build } = obj;",
        "const read = this.require;",
        "const flags = {require: callback}; const load = flags.require;",
        'const load = window.document.defaultView["require"];',
        "const environment = process.env;",
        "const runtime = globalThis.process;",
        'const { require } = globalThis; const r = require; r("fs")',
        'const { require: load } = module; load("fs")',
        'const { ["require"]: load } = obj; load("fs")',
        'const key="require";const { [key]: load } = globalThis;',
        "const load = process.mainModule.require;",
        'eval("require")("fs")',
        'Function("return require")()',
        'new Function("return require")()',
        'const key="require";const r=globalThis[key]',
        "const host = window; const r=host[key]",
        'module.require("fs")',
        'process.mainModule.require("fs")',
        'module["require"]("fs")',
        "const read = module.require;",
        'const require=process.getBuiltinModule("module").createRequire(import.meta.url);require("fs");',
        'function run(require: Function){(require)("fs")}',
        "function f(require: boolean){return require}; const load = require;",
        "const x = {require};",
        'declare const require: (id:string)=>unknown; require("other");',
        'declare module "hidden" {}',
        'type X = import("other").T',
        'const x = import("other")',
        'import mod = require("react")',
        "function f(){ return import /* comment */ (path) }",
        'const x = require("other")',
        "const load = require;"
    ]) {
        assert.throws(() => check(source), /Unexpected dynamic dependency/, source);
    }
});
test("limits computed access and browser code loading in reviewed examples", () => {
    for (const source of [
        'const field = "constructor"; const ref = obj[field]',
        "const { [method]: read } = obj",
        'const result = obj["ev" + "al"]',
        "const ref = document.defaultView",
        "const ref = top[method]",
        "const meta = import.meta.url",
        "new Worker(url)",
        "importScripts(url)",
        'window.setTimeout("code", 0)',
        "setInterval(code, 1)",
        "const load = exports"
    ])
        assert.throws(() => check(source), /Unexpected dynamic dependency/, source);
    check("function at(i: number) { return rows[i]; }");
    check("const key = 'title'; const name = row[key];");
    check("const parent = row; const value = parent.name;");
    check("const Function = () => null; const child = <Function />;");
    check("setTimeout(() => {}, 1); const tick = () => {}; window.setInterval(tick, 1);");
});
test("reports missing syntax tree parent links explicitly", () => {
    const ast = ts.createSourceFile(
        "example.tsx",
        "const value = window.innerWidth;",
        ts.ScriptTarget.Latest
    );
    assert.throws(() => checkImports(ast, "example"), /parent links/);
});
test("distinguishes browser guards and boolean flags from reflective access and calls", () => {
    check("if (window) console.log(window.innerWidth); const test = window ? true : false;");
    check("const { require: enabled } = { require: true }; const view = <Foo enabled={enabled} />");
    check("const { require } = { require: false }; const enabled = !require;");
    check("const el = document.getElementById('sample');");
    for (const source of [
        'const v = Reflect.get(window.parent, "eval")',
        'const v = Object.getOwnPropertyDescriptor(document.defaultView, "eval")',
        "const v = window.opener",
        'const w = obj as { require: boolean }; w.require("other")',
        'const w = obj as { require: boolean }; (w["require"] as any)("other")',
        'const { require: load } = obj; load("other")'
    ])
        assert.throws(() => check(source), /Unexpected dynamic dependency/, source);
});
