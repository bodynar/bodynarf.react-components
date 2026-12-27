import { execFileSync } from "node:child_process";
import { strict as assert } from "node:assert";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { build } from "vite";

// Use the packed files and exports. The temporary app inherits peer packages from the workspace.
const root = fileURLToPath(new URL("../", import.meta.url));
const require = createRequire(import.meta.url);
const { version } = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
const archive = join(root, "dist", `bodynarf-react.components-${version}.tgz`);
// Internal theme tooling, fixtures and tests must never ship, even through subpath exports.
const tar = (...args) => execFileSync("tar", args, { encoding: "utf8" });
const internal =
    /(?:^|\/)(?:scripts|\.test|tests?|__tests__|fixtures?|theme-roles|themeRoles|neutral\.json|corrections\.json|convert\.mjs|convert\.d\.mts|guard\.mjs|generate\.mjs|check-offline\.mjs)\b|\.(?:test|spec)(?:\.|$)/im;
assert.doesNotMatch(tar("-tf", archive), internal);
const packed = JSON.parse(tar("-xOf", archive, "package/package.json"));
assert.ok(packed.exports);
assert.doesNotMatch(JSON.stringify(packed.exports), internal);

const cwd = mkdtempSync(join(root, ".package-check-"));
const run = (tool, args) => execFileSync(process.execPath, [tool, ...args], { cwd, stdio: "inherit" });

try {
    writeFileSync(join(cwd, "package.json"), JSON.stringify({ private: true, type: "module" }));
    run(process.env.npm_execpath, [
        "install",
        "--offline",
        "--ignore-scripts",
        "--legacy-peer-deps",
        "--no-audit",
        "--no-fund",
        "--no-save",
        archive
    ]);

    const entry = join(cwd, "form.tsx");
    writeFileSync(
        entry,
        `
        import { createElement, createRef } from "react";
        import { Button, Text } from "@bodynarf/react.components";
        import DirectButton from "@bodynarf/react.components/components/button";

        export const form = createElement("form", null,
            <Text name="email" />,
            <Button caption="Save" ref={createRef<HTMLButtonElement>()} />,
            <DirectButton caption="Cancel" />
        );
        // @ts-expect-error Inline buttons must have a caption or an icon.
        const missingContent = <Button disabled />;
    `
    );

    for (const [module, resolution] of [
        ["ESNext", "bundler"],
        ["NodeNext", "NodeNext"]
    ]) {
        run(require.resolve("typescript/bin/tsc"), [
            "--noEmit",
            "--strict",
            "--skipLibCheck",
            "--target",
            "ES2020",
            "--jsx",
            "react-jsx",
            "--module",
            module,
            "--moduleResolution",
            resolution,
            entry
        ]);
    }

    const common = { configFile: false, root: cwd, logLevel: "error" };
    const client = await build({
        ...common,
        build: { write: false, lib: { entry, formats: ["es"] } }
    });
    const output = [client].flat().flatMap((bundle) => bundle.output);
    assert.ok(
        output.some((asset) => asset.fileName.endsWith(".css") && asset.source.length > 0),
        "No component styles"
    );

    const server = join(cwd, "server.ts");
    writeFileSync(
        server,
        `
        import { renderToString } from "react-dom/server";
        import * as library from "@bodynarf/react.components";
        import * as hooks from "@bodynarf/react.components/hooks";
        import { form } from "./form";
        export const publicNames = Object.keys(library);
        export const hookNames = Object.keys(hooks).filter(name => /^use[A-Z]/.test(name));
        export const html = renderToString(form);
    `
    );
    await build({
        ...common,
        ssr: { noExternal: ["@bodynarf/react.components"] },
        build: { ssr: server, rollupOptions: { output: { entryFileNames: "server.mjs" } } }
    });
    const { html, publicNames, hookNames } = await import(pathToFileURL(join(cwd, "dist", "server.mjs")).href);
    assert.match(html, /name="email"/);
    assert.match(html, /Save/);
    assert.match(html, /Cancel/);
    const { groups } = JSON.parse(readFileSync(join(root, "COMPONENTS.json"), "utf8"));
    const components = groups.flatMap(({ items }) => items.map(({ name, exportName }) => exportName ?? name));
    for (const name of components) {
        assert.ok(publicNames.includes(name), `Missing root export for catalog entry: ${name}`);
    }

    // A module may expose multiple hooks. Check each public name against the installed documentation.
    const catalog = readFileSync(join(cwd, "node_modules/@bodynarf/react.components/COMPONENTS.md"), "utf8");
    const hooks = catalog.split(/^## Hooks\r?$/m)[1]?.split(/^## /m)[0];
    assert.ok(hooks, "Missing Hooks section in COMPONENTS.md");
    const documented = Array.from(hooks.matchAll(/\*\*(use[A-Z]\w*)\*\*/g), (match) => match[1]);
    assert.deepEqual(documented.sort(), hookNames.sort(), "The Hooks section must match the /hooks exports");
    console.log(`Catalog verified: ${components.length} components, ${hookNames.length} hooks.`);
    console.log("Packed consumer passed (bundler, NodeNext types, client styles and Vite SSR).");
} finally {
    rmSync(cwd, { recursive: true, force: true, maxRetries: 3 });
}
