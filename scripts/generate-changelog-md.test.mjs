import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, utimesSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

const change = {
    component: "Button",
    type: "fix",
    description: "Updated.\r\nMore details.",
    breaking: true,
    breakingDescription: "Reason\n\nBEFORE: old\nAFTER: new"
};
const version = { version: "2.0.0", changes: [change] };
const journal = {
    types: [{ type: "fix", title: "Fixed", description: "API fixes." }],
    versions: [version]
};

const previousMarkdown = "previous\r\n";

// Run the actual CLI against a disposable journal. Invalid input must leave the published Markdown intact.
const run = (t, input, previous = previousMarkdown) => {
    const root = mkdtempSync(join(tmpdir(), "bbr-changelog-"));
    t.after(() => rmSync(root, { recursive: true, force: true }));
    mkdirSync(join(root, "scripts"));
    const script = join(root, "scripts", "generate-changelog-md.mjs");
    const target = join(root, "changelog.md");
    copyFileSync(new URL("./generate-changelog-md.mjs", import.meta.url), script);
    const source = join(root, "changelog.json");
    const text = typeof input === "string" ? input : JSON.stringify(input);
    if (text !== undefined) writeFileSync(source, text);
    const timestamp = new Date("2000-01-01T00:00:00Z");
    if (previous !== null) {
        writeFileSync(target, previous);
        utimesSync(target, timestamp, timestamp);
    }
    const result = spawnSync(process.execPath, [script], { encoding: "utf8", timeout: 15000 });
    assert.ifError(result.error);
    assert.ok(existsSync(target), "The generator must preserve changelog.md");
    if (text === undefined) assert.equal(existsSync(source), false);
    else assert.equal(readFileSync(source, "utf8"), text);
    return { ...result, markdown: readFileSync(target, "utf8"), rewritten: statSync(target).mtimeMs !== timestamp.getTime() };
};

for (const [name, input] of [
    ["missing", undefined],
    ["malformed", "{"]
]) {
    test("preserves Markdown when the journal is " + name, (t) => {
        const { status, stderr, markdown } = run(t, input);
        assert.equal(status, 1);
        assert.match(stderr, /changelog\.json:/);
        assert.equal(markdown, previousMarkdown);
    });
}

test("rejects a non-object journal before checking its fields", (t) => {
    const result = run(t, null);
    assert.equal(result.status, 1);
    assert.match(result.stderr, /changelog\.json: root must be an object/);
    assert.equal(result.rewritten, false);
});

test("creates Markdown with LF and trims component and tag in both sections", (t) => {
    const changes = [{ ...change, component: " Button ", tag: " form " }];
    const result = run(t, { ...journal, versions: [{ ...version, changes }] }, null);
    assert.equal(result.status, 0, result.stderr);
    assert.doesNotMatch(result.markdown, /\r/);
    assert.equal(result.markdown.split("- **Button** *(form)* — ").length - 1, 2);
});

test("rejects duplicate section titles", (t) => {
    const types = [...journal.types, { ...journal.types[0], type: "other", title: "Fixed " }];
    const result = run(t, { ...journal, types });
    assert.equal(result.status, 1);
    assert.match(result.stderr, /duplicate section title/);
    assert.equal(result.markdown, previousMarkdown);
});

test("uses trimmed titles in the legend, migration references and headings", (t) => {
    const types = [{ ...journal.types[0], title: "  Fixed  " }];
    const { status, stderr, markdown } = run(t, { ...journal, types });
    assert.equal(status, 0, stderr);
    assert.ok(markdown.includes("**Fixed**"));
    assert.ok(markdown.includes("«Fixed»"));
    assert.ok(markdown.includes("### Fixed\r\n"));
});

test("keeps acronyms and line endings and skips blank migration lines", (t) => {
    const { status, stderr, markdown } = run(t, journal);
    assert.equal(status, 0, stderr);
    assert.match(markdown, /Fixed\*\* — API fixes/);
    assert.ok(markdown.includes("\r\n  - BEFORE: old\r\n  - AFTER: new"));
    assert.doesNotMatch(markdown, /\r\r| {2}- \r/);
});

test("renders dated releases in order and leaves a second run unchanged", (t) => {
    const input = {
        ...journal,
        versions: [
            { ...version, date: "2026-03-01" },
            { ...version, version: "1.9.0", date: "2026-02-28" }
        ]
    };
    const first = run(t, input);
    assert.equal(first.status, 0, first.stderr);
    assert.deepEqual(first.markdown.match(/^## v.+$/gm), ["## v2.0.0 (2026-03-01)", "## v1.9.0 (2026-02-28)"]);
    const second = run(t, input, first.markdown);
    assert.equal(second.status, 0, second.stderr);
    assert.equal(second.markdown, first.markdown);
    assert.match(second.stdout, /up to date/);
    assert.equal(second.rewritten, false);
});

test("rejects an empty type reference even for an empty release", (t) => {
    const result = run(t, { types: [], versions: [{ ...version, changes: [] }] });
    assert.equal(result.status, 1);
    assert.match(result.stderr, /types must contain/);
    assert.equal(result.markdown, previousMarkdown);
});

test("starts the item with the first nonblank line and preserves following indentation", (t) => {
    const input = { ...journal, versions: [{ ...version, changes: [{ ...change, description: " \r\nUpdated.\n  \n    Example\n  " }] }] };
    const result = run(t, input);
    assert.equal(result.status, 0, result.stderr);
    assert.ok(result.markdown.includes("**Breaking:** Updated.\r\n\r\n      Example"));
});

for (const [name, versions, error] of [
    ["leading zero", [{ ...version, version: "2.01.0" }], /not a version/],
    ["non-string version", [{ ...version, version: ["2.0.0"] }], /not a version/],
    ["blank migration", [{ ...version, changes: [{ ...change, breakingDescription: "  " }] }], /empty "breakingDescription"/],
    ["migration without flag", [{ ...version, changes: [{ ...change, breaking: undefined }] }], /requires "breaking": true/],
    ["empty versions", [], /versions/],
    ["invalid calendar date", [{ ...version, date: "2026-02-29" }], /invalid date/],
    [
        "duplicate version",
        [
            { ...version, date: "2026-01-02" },
            { ...version, date: "2026-01-01" }
        ],
        /duplicate version v2\.0\.0/
    ],
    ["reversed versions", [version, { ...version, version: "3.0.0", date: "2026-01-01" }], /must not follow/],
    [
        "reversed dates",
        [
            { ...version, date: "2026-01-01" },
            { ...version, version: "1.0.0", date: "2026-01-02" }
        ],
        /dated after/
    ],
    ["multiline name", [{ ...version, changes: [{ ...change, component: "Button\n# Heading" }] }], /single line/],
    ["invalid record", [{ ...version, changes: [null] }], /v2\.0\.0\.changes\[0\] must be an object/],
    ["invalid flag", [{ ...version, changes: [{ ...change, breaking: "false" }] }], /must be a boolean/],
    ["reversed migration", [{ ...version, changes: [{ ...change, breakingDescription: "Reason\nAFTER: new\nBEFORE: old" }] }], /in order/]
]) {
    test(`rejects ${name} before writing`, (t) => {
        const { status, stderr, markdown } = run(t, { ...journal, versions });
        assert.equal(status, 1);
        assert.match(stderr, error);
        assert.equal(markdown, previousMarkdown);
    });
}
