import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, relative, sep } from "node:path";

// Writes the `exports` map of the published package (dist/package.json).
// Bundlers do not resolve a directory through an `exports` target, so every folder
// with an index module gets its own entry; the rest of the files go through the pattern.

const dist = process.argv[2] ?? "dist";
const manifestPath = join(dist, "package.json");

if (!existsSync(join(dist, "index.js"))) {
    throw new Error(`"${dist}/index.js" not found: run npm run build before transfer`);
}

const raw = readFileSync(manifestPath, "utf8");
const manifest = JSON.parse(raw);

const folders = [];

const walk = (directory) => {
    for (const item of readdirSync(directory, { withFileTypes: true })) {
        if (item.isDirectory()) {
            const path = join(directory, item.name);

            if (readdirSync(path).includes("index.js")) {
                folders.push(relative(dist, path).split(sep).join("/"));
            }

            walk(path);
        }
    }
};

walk(dist);

const exportsField = {
    ".": {
        types: "./index.d.ts",
        default: "./index.js",
    },
    "./": "./index.js",
    "./package.json": "./package.json",
};

for (const folder of folders.sort()) {
    exportsField[`./${folder}`] = `./${folder}/index.js`;
}

exportsField["./*"] = { types: "./*.d.ts", default: "./*" };

manifest.exports = exportsField;

const eol = raw.includes("\r\n") ? "\r\n" : "\n";

writeFileSync(manifestPath, JSON.stringify(manifest, null, 4).replace(/\n/g, eol) + eol);

console.log(`exports map: ${folders.length} folder entries and the ./* pattern`);
