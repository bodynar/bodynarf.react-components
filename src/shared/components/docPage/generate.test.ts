import { test, expect } from "vitest";
import ts from "typescript";
import { configs } from "./configs";
import { generateTsx } from "./generate";

const sources = import.meta.glob<string>("./examples/*.tsx", { query: "?raw", import: "default", eager: true });
test("all editable examples compile as standalone TSX with strict types", () => {
    const options = {
        module: ts.ModuleKind.ESNext,
        moduleResolution: ts.ModuleResolutionKind.Bundler,
        strict: true,
        jsx: ts.JsxEmit.ReactJSX,
        skipLibCheck: true,
        noEmit: true,
        target: ts.ScriptTarget.ES2022
    };
    const host = ts.createCompilerHost(options);
    const files = new Map<string, string>();
    for (const [name, config] of Object.entries(configs)) {
        const source = sources["./examples/" + name + ".tsx"];
        expect(source, "Missing example " + name).toBeTruthy();
        const file = host.getCurrentDirectory().replaceAll("\\", "/") + "/" + name + ".tsx";
        files.set(file, generateTsx(source, config.initial));
    }
    const input = { caption: '"$&</script>\\\n{}', disabled: false, value: 0, title: "" };
    const code = generateTsx(sources["./examples/Button.tsx"], input);
    expect(code).toContain(JSON.stringify(input.caption));
    expect(code).toContain('"disabled": false');
    expect(code).toContain('"value": 0');
    expect(code).toContain('"title": ""');
    files.set(host.getCurrentDirectory().replaceAll("\\", "/") + "/Edge.tsx", code);
    const read = host.readFile;
    host.readFile = (file) => files.get(file) ?? read(file);
    const program = ts.createProgram([...files.keys()], options, host);
    const errors = ts
        .getPreEmitDiagnostics(program)
        .map((d) => (d.file?.fileName ?? "Global") + " " + ts.flattenDiagnosticMessageText(d.messageText, "\n"));
    expect(errors).toEqual([]);
}, 30000);

test("standalone TSX stays identical across line endings", () => {
    const lf = sources["./examples/ComplexTable.tsx"].replaceAll("\r\n", "\n");
    const crlf = lf.replaceAll("\n", "\r\n");
    const values = configs.ComplexTable.initial;
    const expected = generateTsx(lf, values);
    expect(generateTsx(crlf, values)).toBe(expected);
    expect(generateTsx(lf.replaceAll("\n", "\r"), values)).toBe(expected);
    expect(() => generateTsx("bad\r\nnext", values)).toThrow(/signature: bad$/);
});
