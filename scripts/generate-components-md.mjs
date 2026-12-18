import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// Fills COMPONENTS.md from COMPONENTS.json, the catalog the documentation site reads.
// A block starts at its marker line (`<!-- COMPONENTS.json:<group id> -->`) and ends at
// the next marker or heading, so a hand-written subsection keeps its place after a group.

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const { groups } = JSON.parse(readFileSync(join(root, "COMPONENTS.json"), "utf8"));
const markdown = readFileSync(join(root, "COMPONENTS.md"), "utf8");

const eol = markdown.includes("\r\n") ? "\r\n" : "\n";
const marker = /^<!-- COMPONENTS\.json:([a-z0-9-]+) -->$/;
const heading = /^#{1,6} /;

const renderGroup = ({ title, description, items }) => [
    `## ${title}`,
    "",
    ...(description ? [description, ""] : []),
    ...items.map(
        ({ name, since, exportName, description: text }) =>
            ` - **${name}**${since ? ` *(new in v${since})*` : ""}${exportName ? ` (\`${exportName}\`)` : ""} — ${text}`
    ),
    ""
];

const lines = markdown.split(eol);
const output = [];
const rendered = new Set();

for (let index = 0; index < lines.length; index++) {
    const match = lines[index].match(marker);

    if (!match) {
        output.push(lines[index]);
        continue;
    }

    const group = groups.find(({ id }) => id === match[1]);

    if (!group) {
        throw new Error(`COMPONENTS.md has a marker for the group "${match[1]}" that COMPONENTS.json does not have`);
    }

    let end = index + 1;

    if (heading.test(lines[end] ?? "")) {
        end++;
    }

    while (end < lines.length && !heading.test(lines[end]) && !marker.test(lines[end])) {
        end++;
    }

    output.push(lines[index], ...renderGroup(group));
    rendered.add(group.id);
    index = end - 1;
}

const missing = groups.filter(({ id }) => !rendered.has(id)).map(({ id }) => id);

if (missing.length > 0) {
    throw new Error(`COMPONENTS.md has no marker for the groups: ${missing.map((id) => `<!-- COMPONENTS.json:${id} -->`).join(", ")}`);
}

const result = output.join(eol);

if (result !== markdown) {
    writeFileSync(join(root, "COMPONENTS.md"), result);
}

console.log(
    `${groups.length} groups, ${groups.reduce((sum, { items }) => sum + items.length, 0)} components: COMPONENTS.md ${result === markdown ? "is up to date" : "updated"}`
);
