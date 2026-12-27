import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { publishPatterns } from "./patterns.mjs";
import { configs } from "../src/shared/components/docPage/configs.ts";
import { generateTsx } from "../src/shared/components/docPage/generate.ts";
import { pilot, exercise } from "../checks/pilot-actions.mjs";
import { standalone } from "../checks/standalone.mjs";
import { out, entries, version, schema } from "./catalog.mjs";

const files = {};
const manifest = [];
const installed = (name) => JSON.parse(readFileSync("node_modules/" + name + "/package.json")).version;
for (const name of Object.keys(pilot)) {
    const entry = entries.find((e) => e.name === name);
    const source = readFileSync("src/shared/components/docPage/examples/" + name + ".tsx", "utf8");
    files[name] = generateTsx(source, configs[name].initial);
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
await import("./markdown.mjs");
import { verify } from "./verify.mjs";
import { components, symbols } from "./metadata.mjs";
verify(out, entries, version, components, symbols);
