import { spawnSync } from "node:child_process";
import { copyFileSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { basename, dirname, join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

// Builds the published package in `dist/`: compiles `src/`, copies the styles and the package files,
// writes the `exports` map. `npm pack` and `npm publish` in `dist/` take the folder as it is.

const root = fileURLToPath(new URL("../", import.meta.url));
const src = join(root, "src");
const dist = join(root, "dist");
const require = createRequire(import.meta.url);

const listFiles = (directory) =>
    readdirSync(directory, { recursive: true, withFileTypes: true })
        .filter((entry) => entry.isFile())
        .map((entry) => join(entry.parentPath, entry.name));

const copy = (from, to) => {
    mkdirSync(dirname(to), { recursive: true });
    copyFileSync(from, to);
};

// `tsc` writes over the previous build: a module deleted from `src/` and the archives of the previous runs would otherwise stay
rmSync(dist, { recursive: true, force: true, maxRetries: 3 });

// The tools are started through Node: `npx` needs a shell on Windows
const run = (tool, args) => {
    const status = spawnSync(process.execPath, [require.resolve(tool), ...args], { cwd: root, stdio: "inherit" }).status;

    if (status !== 0) {
        throw new Error(`"${tool} ${args.join(" ")}" exited with code ${status}`);
    }
};

run("typescript/bin/tsc", ["-p", "tsconfig.json"]);
run("tsc-alias/dist/bin/index.js", ["-p", "tsconfig.json", "--resolve-full-paths"]);

for (const file of listFiles(src).filter((file) => file.endsWith(".scss"))) {
    copy(file, join(dist, relative(src, file)));
}

for (const file of ["readme.md", "MIGRATION.md", "COMPONENTS.md", "changelog.md", "LICENSE", ".npmignore"]) {
    copy(join(root, file), join(dist, file));
}

// Bundlers do not resolve a directory through an `exports` target, so every folder with an index module
// gets its own entry; the rest of the files go through the pattern.
const folders = listFiles(dist)
    .filter((file) => basename(file) === "index.js")
    .map((file) => relative(dist, dirname(file)).split(sep).join("/"))
    .filter((folder) => folder !== "")
    .sort();

const exportsField = {
    ".": {
        types: "./index.d.ts",
        default: "./index.js"
    },
    "./": "./index.js",
    "./package.json": "./package.json"
};

for (const folder of folders) {
    exportsField[`./${folder}`] = `./${folder}/index.js`;
}

exportsField["./*"] = { types: "./*.d.ts", default: "./*" };

const raw = readFileSync(join(root, "package.json"), "utf8");
const manifest = JSON.parse(raw);

delete manifest.scripts;
delete manifest.devDependencies;
manifest.exports = exportsField;

const eol = raw.includes("\r\n") ? "\r\n" : "\n";

writeFileSync(join(dist, "package.json"), JSON.stringify(manifest, null, 4).replace(/\n/g, eol) + eol);

console.log(`Package is built in dist: ${folders.length} folder entries in the exports map`);
