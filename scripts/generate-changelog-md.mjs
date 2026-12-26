import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// Builds changelog.md from changelog.json. The built file is the one the npm package ships.
// A version with breaking changes opens with the BREAKING CHANGES block: every change with
// `breaking: true`, in the order of the list, so a breaking change is written once — in the
// place it takes in the block. Its `breakingDescription` is the reason on the first line, then
// a `BEFORE:` line with the call before the change and an `AFTER:` one.
// The `date` of a version is the day its branch was merged into master; the newest version has
// no date until it is merged.
// The reference of the types of a change is the `types` of changelog.json: the types a change can
// have, the title of the section each of them makes and the sentence of the legend the file opens with.

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const target = join(root, "changelog.md");
const readChangelog = () => {
    try {
        return JSON.parse(readFileSync(join(root, "changelog.json"), "utf8"));
    } catch (error) {
        throw new Error(`changelog.json: ${error.message}`, { cause: error });
    }
};

const check = (condition, message) => {
    if (!condition) {
        throw new Error(`changelog.json: ${message}`);
    }
};

const checkRecords = (items, name) => {
    check(Array.isArray(items), `"${name}" must be an array`);
    items.forEach((item, index) => {
        check(item !== null && typeof item === "object" && !Array.isArray(item), `${name}[${index}] must be an object`);
    });
};

const isSingleLine = (text) => typeof text === "string" && text.trim() !== "" && !/[\r\n]/.test(text);

const splitLines = (text) => text.split(/\r\n?|\n/);

const breakingLines = (text) =>
    splitLines(text)
        .map((line) => line.trim())
        .filter(Boolean);

const data = readChangelog();
check(data !== null && typeof data === "object" && !Array.isArray(data), "root must be an object");
checkRecords(data.types, "types");
checkRecords(data.versions, "versions");
const { versions } = data;
check(data.types.length > 0, "types must contain at least one change type");
check(versions.length > 0, "versions must contain at least one release");

const types = data.types.map(({ type, title, description }) => {
    check(typeof type === "string" && /^\w+$/.test(type), `the reference of the types: "${type}" is not a name`);
    check(isSingleLine(title), `the title of type "${type}" must be a nonempty single line`);
    check(title.trim().toUpperCase() !== "BREAKING CHANGES", "reserved section title: BREAKING CHANGES");
    check(isSingleLine(description), `the description of type "${type}" must be a nonempty single line`);
    return { type, title: title.trim(), description: description.trim() };
});
check(new Set(types.map(({ type }) => type)).size === types.length, "the reference of the types names one type twice");

check(new Set(types.map(({ title }) => title)).size === types.length, "duplicate section title");

const sectionTitles = new Map(types.map(({ type, title }) => [type, title]));

const allowedTypes = [...sectionTitles.keys()].join(", ");

const checkChange = ({ component, tag, type, description, breaking, breakingDescription }) => {
    check(isSingleLine(component), "the component name must be a nonempty single line");
    check(tag === undefined || isSingleLine(tag), `"${component}": the tag must be a nonempty single line`);
    check(sectionTitles.has(type), `"${component}": the type "${type}" is not one of ${allowedTypes}`);
    check(typeof description === "string" && description.trim() !== "", `"${component}": the description is empty`);
    check(breaking === undefined || typeof breaking === "boolean", `"${component}": "breaking" must be a boolean`);
    check(!breaking || typeof breakingDescription === "string", `"${component}": a breaking change without "breakingDescription"`);
    check(breaking || breakingDescription === undefined, `"${component}": "breakingDescription" requires "breaking": true`);

    if (breaking) {
        const lines = breakingLines(breakingDescription);

        check(lines.length > 0, `"${component}": empty "breakingDescription"`);
        check(!/^(BEFORE|AFTER):/.test(lines[0]), `"${component}": "breakingDescription" does not start with the reason`);
        check(
            lines.length === 3 && /^BEFORE:\s*\S/.test(lines[1]) && /^AFTER:\s*\S/.test(lines[2]),
            `"${component}": expected the reason, BEFORE: and AFTER: in order`
        );
    }
};

const renderSubject = ({ component, tag }) => `**${component.trim()}**${tag ? ` *(${tag.trim()})*` : ""}`;

const renderItem = (change, lines) => [
    `- ${renderSubject(change)} — ${lines[0]}`,
    ...lines.slice(1).map((line) => (line.trim() === "" ? "" : `  ${line}`))
];

const renderVersion = ({ version, date, changes }, index) => {
    check(typeof version === "string" && /^(?:0|[1-9]\d*)(?:\.(?:0|[1-9]\d*)){2}$/.test(version), `"${version}" is not a version number`);
    check(date !== undefined || index === 0, `"${version}": the date is missing`);
    check(
        date === undefined || (typeof date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(date)),
        `"${version}": the date "${date}" is not a YYYY-MM-DD day`
    );
    if (date !== undefined) {
        const parsed = new Date(date);
        check(!Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === date, `"${version}": invalid date "${date}"`);
    }
    checkRecords(changes, `v${version}.changes`);
    changes.forEach((change, position) => {
        try {
            checkChange(change);
        } catch (error) {
            throw new Error(`v${version}.changes[${position}]: ${error.message}`, { cause: error });
        }
    });

    const breaking = changes.filter((change) => change.breaking);
    const lines = [`## v${version}${date ? ` (${date})` : ""}`, ""];

    if (breaking.length > 0) {
        lines.push("### BREAKING CHANGES", "");
        lines.push(
            `What an application has to change when it updates to v${version}. Each item points at the section with the description of the change.`,
            ""
        );

        for (const change of breaking) {
            const [reason, ...examples] = breakingLines(change.breakingDescription);

            lines.push(`- ${renderSubject(change)} — ${reason} (see «${sectionTitles.get(change.type)}»)`);
            lines.push(...examples.map((line) => `  - ${line}`));
        }

        lines.push("");
    }

    for (const { type, title } of types) {
        const items = changes.filter((change) => change.type === type);

        if (items.length === 0) {
            continue;
        }

        lines.push(`### ${title}`, "");

        for (const change of items) {
            const linesOfText = splitLines(change.description);
            const nonblank = (line) => line.trim() !== "";
            const [first, ...rest] = linesOfText.slice(linesOfText.findIndex(nonblank), linesOfText.findLastIndex(nonblank) + 1);

            lines.push(...renderItem(change, [change.breaking ? `**Breaking:** ${first}` : first, ...rest]));
        }

        lines.push("");
    }

    return lines;
};

const sections = versions.flatMap(renderVersion);
const changes = versions.flatMap(({ changes: items }) => items);

const numbers = (version) => version.split(".").map(BigInt);

for (let index = 1; index < versions.length; index++) {
    const previous = numbers(versions[index - 1].version);
    const current = numbers(versions[index].version);
    const order = previous.findIndex((part, position) => part !== current[position]);

    check(order !== -1, `duplicate version v${versions[index].version}`);
    check(
        previous[order] > current[order],
        `v${versions[index].version} must not follow v${versions[index - 1].version}: the versions go from the newest`
    );

    const { version: name, date } = versions[index];
    const { version: previousName, date: previousDate } = versions[index - 1];

    check(
        date === undefined || previousDate === undefined || date <= previousDate,
        `v${name} (${date}) is dated after v${previousName} (${previousDate})`
    );
}

const current = existsSync(target) ? readFileSync(target, "utf8") : "";
const eol = current.includes("\r\n") ? "\r\n" : "\n";
const sentence = ({ title, description }) => `**${title}** — ${description.replace(/^What /, "what ")}`;
const legend = `A change has one of ${types.length} types. ` + types.map(sentence).join(" ");
const markdown =
    ["# Change log", "All changes will be published here in reverse chronological order", "", legend, "", ...sections].join(eol) + eol;

if (markdown !== current) {
    writeFileSync(target, markdown);
}

const breaking = changes.filter((change) => change.breaking).length;

console.log(
    `${versions.length} versions, ${changes.length} changes (${breaking} breaking): changelog.md ${markdown === current ? "is up to date" : "updated"}`
);
