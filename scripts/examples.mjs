import { mkdtempSync, copyFileSync, rmSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { publishVersion } from "./publish-version.mjs";
import { pathToFileURL } from "node:url";
import { publishPatterns } from "./patterns.mjs";
import { configs } from "../src/shared/components/docPage/configs.ts";
import { generateTsx } from "../src/shared/components/docPage/generate.ts";
import { pilot, exercise } from "../checks/pilot-actions.mjs";
import { standalone } from "../checks/standalone.mjs";
import { createCatalog } from "./catalog.mjs";

import { verify } from "./verify.mjs";
import { components, symbols, writeReport, publishMetadata } from "./metadata.mjs";
import { writeMarkdown } from "./markdown.mjs";
export async function buildExamples() {
    writeReport();
    const staging = mkdtempSync("node_modules/.bbr-docs-");
    try {
        const { out, entries, version, schema } = createCatalog(staging);
        const files = {};
        const manifest = [];
        const installed = (name) => JSON.parse(readFileSync("node_modules/" + name + "/package.json")).version;
        const dependencies = Object.fromEntries(
            [
                "react",
                "react-dom",
                "@bodynarf/react.components",
                "@bodynarf/utils",
                "bulma",
                "bootstrap-icons",
                "sass",
                "typescript"
            ].map((name) => [name, installed(name)])
        );

        for (const name of Object.keys(pilot)) {
            const entry = entries.find((e) => e.name === name);
            if (!entry || !Object.hasOwn(configs, name))
                throw Error("Missing pilot metadata or settings: " + name);
            const source = readFileSync("src/shared/components/docPage/examples/" + name + ".tsx", "utf8");
            files[name] = generateTsx(source, configs[name].initial);
            const example = {
                id: entry.id + "-basic",
                version,
                schema,
                dependencies,
                path: "examples/" + entry.id + "-basic.tsx",
                exportName: name
            };
            manifest.push(example);
            entry.examples = [example];
        }
        // Publish the batch only after all imports, types and user interactions succeed.
        await standalone(files, exercise);
        await publishPatterns(out, entries, version);
        mkdirSync(out + "/examples", { recursive: true });
        for (const item of manifest) writeFileSync(out + "/" + item.path, files[item.exportName]);
        writeFileSync(out + "/examples/index.json", JSON.stringify(manifest, null, 2));
        writeFileSync(out + "/catalog.json", JSON.stringify({ schema, version, entries }, null, 2));

        writeMarkdown(out, entries, version, staging);
        copyFileSync("public/mcp.md", staging + "/mcp.md");
        verify(out, entries, version, components, symbols, staging);
        publishVersion(out, "public/ai", version);
        for (const name of ["llms.txt", "llms-full.txt"]) copyFileSync(staging + "/" + name, "public/" + name);
        publishMetadata();
    } finally {
        rmSync(staging, { recursive: true, force: true });
    }
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await buildExamples();
