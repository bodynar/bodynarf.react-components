import { build } from "vite";
import { rmSync, mkdirSync, writeFileSync, mkdtempSync } from "node:fs";
import { resolve } from "node:path";
import ts from "typescript";
import { check } from "./browser.mjs";

export async function standalone(files, actions) {
    mkdirSync("test-results", { recursive: true });
    const root = mkdtempSync(resolve("test-results/app-"));
    try {
        const paths = Object.entries(files).map(([id, code]) => {
            if (!/^[a-z][a-z0-9_-]*$/i.test(id)) throw Error("Invalid standalone example id");
            const path = resolve(root, id + ".tsx");
            writeFileSync(path, code);
            return path;
        });
        const program = ts.createProgram(paths, {
            strict: true,
            jsx: ts.JsxEmit.ReactJSX,
            module: ts.ModuleKind.ESNext,
            moduleResolution: ts.ModuleResolutionKind.Bundler,
            skipLibCheck: true,
            noEmit: true,
            target: ts.ScriptTarget.ES2022
        });
        const errors = ts.getPreEmitDiagnostics(program);
        if (errors.length)
            throw Error(
                errors
                    .map((e) => e.file?.fileName + " " + ts.flattenDiagnosticMessageText(e.messageText, "\n"))
                    .join("\n")
            );
        writeFileSync(
            root + "/index.html",
            '<html lang="en"><meta charset="utf-8"><div id="root"></div><script type="module" src="./main.tsx"></script></html>'
        );
        writeFileSync(
            root + "/main.tsx",
            `
        import "bulma/css/bulma.min.css";
        import "bootstrap-icons/font/bootstrap-icons.css";
        import {createRoot} from "react-dom/client";
        const files=import.meta.glob(["./*.tsx","!./main.tsx"],{eager:true});
        const Example=files["./"+location.hash.slice(1)+".tsx"]?.default;
        if(!Example)throw Error("Unknown example");
        createRoot(document.getElementById("root")).render(<Example />);
    `
        );
        await build({
            configFile: false,
            root,
            logLevel: "error",
            esbuild: { jsx: "automatic" },
            css: { preprocessorOptions: { scss: { quietDeps: true, silenceDeprecations: ["mixed-decls"] } } }
        });
        await check(
            async (page, base) => {
                for (const id of Object.keys(files)) {
                    await page.goto(base + "?case=" + id + "#" + id);
                    await page.locator("#root > *:visible").first().waitFor();
                    await actions(page, id);
                    console.log("Standalone", id, "OK");
                }
            },
            { root, configFile: false }
        );
    } finally {
        rmSync(root, { recursive: true, force: true });
    }
}
