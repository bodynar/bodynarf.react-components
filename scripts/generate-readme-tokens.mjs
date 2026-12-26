import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// Fills the token table of readme.md from the `:root` block of src/styles/tokens.scss, one row per custom property.

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const source = join(root, "src/styles/tokens.scss");
const target = join(root, "readme.md");

const startMarker =
    "<!-- tokens:start — generated from src/styles/tokens.scss by scripts/generate-readme-tokens.mjs, do not edit by hand -->";
const endMarker = "<!-- tokens:end -->";
const startPattern = /^<!-- tokens:start\b.*-->$/;
const endPattern = /^<!-- tokens:end -->$/;

const check = (condition, message) => {
    if (!condition) {
        throw new Error(message);
    }
};

const scss = readFileSync(source, "utf8")
    .replace(/\r\n/g, "\n")
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .split("\n")
    .map((line) => line.replace(/\/\/.*$/, ""))
    .join("\n");
const global = scss.match(/^[ \t]*([^\n{}]*:root[^\n{}]*)\{([^}]*)\}/m);

check(global !== null, "src/styles/tokens.scss has no `:root` block");

const tokens = global[2]
    .split(";")
    .map((declaration) => declaration.trim())
    .filter((declaration) => declaration !== "")
    .map((declaration) => {
        const match = declaration.match(/^(--[\w-]+)\s*:\s*([\s\S]+)$/);

        check(match !== null, `src/styles/tokens.scss: "${declaration}" in the \`:root\` block is not a custom property`);

        return match;
    })
    .map(([, token, value]) => {
        // The variable is read from `var(...)`, not from the name of the token: `--bbr-focus-ring` follows `--bulma-link`
        const follows = value.match(/^var\(\s*(--bulma-[\w-]+)\s*(?:,\s*([\s\S]*?))?\s*\)$/);

        return { token, variable: follows?.[1] ?? "", value: (follows?.[2] ?? value).replace(/\s+/g, " ") };
    });

const readme = readFileSync(target, "utf8");
const eol = readme.includes("\r\n") ? "\r\n" : "\n";
const lines = readme.split(eol);

const find = (pattern, marker) => {
    const found = lines.flatMap((line, index) => (pattern.test(line) ? [index] : []));

    check(found.length === 1, `readme.md: the marker "${marker}" is found ${found.length} times, once expected`);

    return found[0];
};

const start = find(startPattern, "<!-- tokens:start … -->");
const end = find(endPattern, endMarker);

check(start < end, `readme.md: the marker "${endMarker}" stands before the marker of the token table`);

const code = (text) => `\`${text}\``;
const table = [
    "| № | Token | Bulma variable | Default value |",
    "|---|---|---|---|",
    ...tokens.map(
        ({ token, variable, value }, index) => `| ${index + 1} | ${code(token)} | ${variable ? code(variable) : "—"} | ${code(value)} |`
    )
];

const result = [...lines.slice(0, start), startMarker, ...table, endMarker, ...lines.slice(end + 1)].join(eol);

if (result !== readme) {
    writeFileSync(target, result);
}

console.log(`${tokens.length} tokens: readme.md ${result === readme ? "is up to date" : "updated"}`);
