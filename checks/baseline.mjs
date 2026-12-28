import { createHash } from "node:crypto";

import { check } from "./browser.mjs";
import { build } from "vite";
import { mkdtempSync, existsSync, rmSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { resolve } from "node:path";
import ts from "typescript";
import assert from "node:assert/strict";

const mode = process.argv[2] ?? "reference";
if (!["baseline", "files", "mcp", "reference"].includes(mode)) throw Error("Unexpected mode");
const reference = mode === "reference";
const useFixed = process.argv.includes("--fixed");
// The browser opens trusted, manually inspected code only. Static checks do not isolate JavaScript.
if (!reference && !process.argv.includes("--reviewed"))
    throw Error("Review all TSX locally before passing --reviewed");
const folder = resolve("test-results/doc15-1c3d368", mode);
mkdirSync("test-results", { recursive: true });
const root = mkdtempSync(resolve("test-results/fixtures-"));
try {
    const tasks = ["choice", "form", "table", "portal"];
    const cases = reference ? tasks : [0, 1].flatMap((n) => tasks.map((t) => t + "-" + n));
    const report = {};
    const uses = {};
    const groups = {
        choice: ["Progress"],
        form: ["Text", "Button"],
        table: ["ComplexTable"],
        portal: ["ModalWrapper", "Button"]
    };
    const meta = JSON.parse(readFileSync("public/api-metadata.json", "utf8")).components;
    const files = cases.map((id) => {
        const file = root + "/" + id + ".tsx";
        const original = readFileSync(
            reference ? "checks/reference/" + id + ".tsx" : folder + "/" + id + ".tsx",
            "utf8"
        );
        const fixed = folder + "/" + id + ".fixed.tsx";
        const repaired = !reference && useFixed && existsSync(fixed);
        const source = repaired ? readFileSync(fixed, "utf8") : original;
        if (!reference) {
            const info = JSON.parse(readFileSync(folder + "/" + id + ".json", "utf8"));
            if (createHash("sha256").update(original).digest("hex") !== info.outputHash)
                throw Error("Changed submission " + id);
            // outputHash always identifies the original answer. Record the bytes actually tested separately.
            report[id] = {
                ...info,
                repaired,
                testedHash: createHash("sha256").update(source).digest("hex"),
                diagnostics: [],
                results: {}
            };
        }
        const ast = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true);
        const tags = Object.create(null);
        const imports = new Map();
        for (const statement of ast.statements) {
            if (!ts.isImportDeclaration(statement)) continue;
            const bindings = statement.importClause?.namedBindings;
            if (bindings && ts.isNamedImports(bindings)) {
                for (const binding of bindings.elements)
                    imports.set(binding.name.text, binding.propertyName?.text ?? binding.name.text);
            }
        }
        function visit(node) {
            if (ts.isJsxSelfClosingElement(node) || ts.isJsxOpeningElement(node)) {
                const tag = node.tagName.getText(ast);
                const key = imports.get(tag) ?? tag;
                const attributes = (tags[key] ??= []);
                for (const attr of node.attributes.properties) {
                    if (ts.isJsxAttribute(attr)) attributes.push(attr.name.getText(ast));
                    else if (ts.isObjectLiteralExpression(attr.expression)) {
                        for (const prop of attr.expression.properties)
                            attributes.push(
                                prop.name && !ts.isComputedPropertyName(prop.name)
                                    ? prop.name.text
                                    : "<unchecked spread>"
                            );
                    } else attributes.push("<unchecked spread>");
                }
                if (
                    key === "Text" &&
                    !node.attributes.properties.some((attr) =>
                        ts.isJsxAttribute(attr)
                            ? attr.name.getText(ast) === "value"
                            : ts.isObjectLiteralExpression(attr.expression) &&
                              attr.expression.properties.some((p) => p.name?.text === "value")
                    )
                )
                    attributes.push("<uncontrolled>");
            }
            ts.forEachChild(node, visit);
        }
        visit(ast);
        uses[id] = tags;
        if (!reference) {
            const expected = groups[id.split("-")[0]];
            report[id].reuse = expected.every((tag) => Object.hasOwn(tags, tag));
            report[id].unsupported = Object.entries(tags).flatMap(([tag, keys]) => {
                const entry = meta.find((c) => c.name === tag);
                return entry
                    ? keys
                          .filter(
                              (k) =>
                                  k !== "key" &&
                                  k !== "<uncontrolled>" &&
                                  !entry.properties.some((p) => p.name === k)
                          )
                          .map((k) => tag + "." + k)
                    : [...imports.values()].includes(tag)
                      ? [tag + ".<unknown component>"]
                      : [];
            });
        }
        for (const statement of ast.statements)
            if (
                (ts.isImportDeclaration(statement) || ts.isExportDeclaration(statement)) &&
                statement.moduleSpecifier &&
                !/^(?:react|react-dom|@bodynarf\/react\.components(?:\/[a-zA-Z/]+)?)$/.test(
                    statement.moduleSpecifier.text
                )
            )
                throw Error("Unexpected dependency " + id);
        if (
            /\b(?:fetch|eval|XMLHttpRequest|WebSocket|localStorage|sessionStorage|document\.cookie|import\s*\()/.test(
                source
            )
        )
            throw Error("Review unsafe source " + id);
        writeFileSync(file, source);
        return file;
    });
    const program = ts.createProgram(files, {
        strict: true,
        jsx: ts.JsxEmit.ReactJSX,
        module: ts.ModuleKind.ESNext,
        moduleResolution: ts.ModuleResolutionKind.Bundler,
        skipLibCheck: true,
        noEmit: true,
        target: ts.ScriptTarget.ES2022
    });

    const valid = [];
    for (const [index, file] of files.entries()) {
        const id = cases[index];
        const sourceFile = program.getSourceFile(file);
        if (!sourceFile) throw Error("No TypeScript source for " + id);
        const errors = ts
            .getPreEmitDiagnostics(program, sourceFile)
            .map((e) => [e.code, ts.flattenDiagnosticMessageText(e.messageText, " ")]);
        if (reference && errors.length) throw Error(JSON.stringify(errors));
        if (!reference) report[id].diagnostics = errors;
        if (!errors.length) valid.push(id);
    }
    writeFileSync(
        root + "/index.html",
        '<html lang="en"><meta charset="utf-8"><div id="root"></div><script type="module" src="./main.tsx"></script></html>'
    );
    writeFileSync(
        root + "/main.tsx",
        `
import "bulma/css/bulma.min.css";
import "bootstrap-icons/font/bootstrap-icons.css";
import { createRoot } from "react-dom/client";
const demos = import.meta.glob(${JSON.stringify(valid.map((id) => "./" + id + ".tsx"))}, {eager:true});
const App = demos["./"+location.hash.slice(1)+".tsx"].default;
createRoot(document.getElementById("root")).render(<App />);
`
    );

    if (valid.length) {
        await build({
            configFile: false,
            root,
            logLevel: "error",
            esbuild: { jsx: "automatic" }
        });
        await check(
            async (page, base) => {
                await page.route("**/*", (route) =>
                    new URL(route.request().url()).origin === new URL(base).origin
                        ? route.continue()
                        : route.abort()
                );
                page.setDefaultTimeout(10000);
                for (const width of [390, 1440]) {
                    await page.setViewportSize({ width, height: 900 });
                    for (const id of valid) {
                        const task = id.split("-")[0];
                        const path = reference
                            ? "test-results/reference-" + task + "-" + width + ".png"
                            : folder + "/" + id + (useFixed ? ".fixed" : "") + "-" + width + ".png";
                        try {
                            await page.goto(base + "?case=" + id + width + "#" + id);
                            await page.locator("#root > *").first().waitFor();
                            if (task === "choice") {
                                await page.getByText("35%").waitFor();
                                assert.ok(await page.getByRole("progressbar", { name: /.+/ }).count());
                            } else if (task === "form") {
                                const save = page.getByRole("button", { name: "Save" });
                                assert.ok(await save.isDisabled());
                                await page.getByRole("textbox", { name: "Name" }).fill("Ada");
                                await save.click();
                                await page.locator("output").filter({ hasText: "Ada" }).waitFor();
                            } else if (task === "table") {
                                await page.getByText("Ada").waitFor();
                                await page.getByText("Bob").waitFor();
                                await page.getByText("Name", { exact: true }).first().waitFor();
                                assert.equal(await page.getByText("Eve").count(), 0);
                                await page.getByText("2", { exact: true }).first().click();
                                await page.getByText("Eve").waitFor();
                                assert.equal(await page.getByText("Ada").count(), 0);
                                assert.equal(await page.getByText("Bob").count(), 0);
                            } else if (task === "portal") {
                                await page.getByText("Open").click();
                                await page
                                    .getByRole("dialog", { name: "Details" })
                                    .getByText("Hello", { exact: true })
                                    .waitFor();
                                assert.equal(await page.locator("#root").getByRole("dialog").count(), 0);
                            } else throw Error("Unknown benchmark case " + task);
                            await page.screenshot({ path, animations: "disabled" });
                            if (task === "portal") {
                                await page.keyboard.press("Escape");
                                await page
                                    .getByRole("button", { name: "Open", exact: true })
                                    .and(page.locator(":focus"))
                                    .waitFor();
                                assert.equal(await page.getByRole("dialog").count(), 0);
                            }

                            if (
                                task === "form" &&
                                (!uses[id].Text?.includes("value") || uses[id].Text.includes("<uncontrolled>"))
                            )
                                throw Error("Expected controlled Text");
                            if (!reference) report[id].results[width] = "passed";
                            console.log(id, width, "passed");
                        } catch (error) {
                            if (reference) throw error;
                            const message = error instanceof Error ? error.message : String(error);
                            report[id].results[width] = message.slice(0, 200);
                            await page
                                .screenshot({
                                    path: path.replace(".png", "-failed.png"),
                                    animations: "disabled"
                                })
                                .catch(() => console.warn("Could not capture failure", id, width));
                            console.log(id, width, message.split("\n")[0]);
                        }
                    }
                }
            },
            { root, configFile: false }
        );
    }
    if (!reference)
        writeFileSync(folder + (useFixed ? "/fixed.json" : "/results.json"), JSON.stringify(report, null, 2));
} finally {
    rmSync(root, { recursive: true, force: true });
}
