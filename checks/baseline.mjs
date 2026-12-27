import { createHash } from "node:crypto";
import { mkdtempSync, existsSync } from "node:fs";
import { check } from "./browser.mjs";
import { build } from "vite";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { resolve } from "node:path";
import ts from "typescript";
import assert from "node:assert/strict";

const mode = process.argv[2] ?? "reference";
if (!["baseline", "files", "mcp", "reference"].includes(mode)) throw Error("Unexpected mode");
const reference = mode === "reference";
const folder = resolve("test-results/doc15-1c3d368", mode);
mkdirSync("test-results", { recursive: true });
const root = mkdtempSync(resolve("test-results/fixtures-"));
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
    const repaired = !reference && process.argv.includes("--fixed") && existsSync(fixed);
    const source = repaired ? readFileSync(fixed, "utf8") : original;
    if (!reference) {
        const info = JSON.parse(readFileSync(folder + "/" + id + ".json", "utf8"));
        if (createHash("sha256").update(original).digest("hex") !== info.outputHash)
            throw Error("Changed submission " + id);
        report[id] = { ...info, repaired, diagnostics: [], results: {} };
    }
    const ast = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true);
    const tags = {};
    function visit(node) {
        if (ts.isJsxSelfClosingElement(node) || ts.isJsxOpeningElement(node)) {
            const key = node.tagName.getText(ast);
            tags[key] = node.attributes.properties.filter(ts.isJsxAttribute).map((prop) => prop.name.getText(ast));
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
                      .filter((k) => k !== "key" && !entry.properties.some((p) => p.name === k))
                      .map((k) => tag + "." + k)
                : [];
        });
    }
    for (const statement of ast.statements)
        if (
            ts.isImportDeclaration(statement) &&
            !/^(?:react|react-dom|@bodynarf\/react\.components(?:\/[a-zA-Z/]+)?)$/.test(statement.moduleSpecifier.text)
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
    const errors = ts
        .getPreEmitDiagnostics(program, program.getSourceFile(file))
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
                route.request().url().startsWith(base) ? route.continue() : route.abort()
            );
            page.setDefaultTimeout(10000);
            for (const width of [390, 1440]) {
                await page.setViewportSize({ width, height: 900 });
                for (const id of valid) {
                    const task = id.split("-")[0];
                    const path = reference
                        ? "test-results/reference-" + task + "-" + width + ".png"
                        : folder + "/" + id + (process.argv.includes("--fixed") ? ".fixed" : "") + "-" + width + ".png";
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
                        } else {
                            await page.getByText("Open").click();
                            await page
                                .getByRole("dialog", { name: "Details" })
                                .getByText("Hello", { exact: true })
                                .waitFor();
                            assert.equal(await page.locator("#root").getByRole("dialog").count(), 0);
                        }
                        await page.screenshot({ path, animations: "disabled" });
                        if (task === "portal") {
                            await page.keyboard.press("Escape");
                            await page
                                .getByRole("button", { name: "Open", exact: true })
                                .and(page.locator(":focus"))
                                .waitFor();
                            assert.equal(await page.getByRole("dialog").count(), 0);
                        }

                        if (task === "form" && !uses[id].Text?.includes("value"))
                            throw Error("Expected controlled Text");
                        if (!reference) report[id].results[width] = "passed";
                        console.log(id, width, "passed");
                    } catch (error) {
                        if (reference) throw error;
                        report[id].results[width] = error.message.slice(0, 200);
                        await page.screenshot({
                            path: path.replace(".png", "-failed.png"),
                            animations: "disabled"
                        });
                        console.log(id, width, error.message.split("\n")[0]);
                    }
                }
            }
        },
        { root, configFile: false }
    );
}
if (!reference)
    writeFileSync(
        folder + (process.argv.includes("--fixed") ? "/fixed.json" : "/results.json"),
        JSON.stringify(report, null, 2)
    );
