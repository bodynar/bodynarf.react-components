import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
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

// Run the actual CLI against a disposable journal. Invalid input must leave the published Markdown intact.
const run = (t, input) => {
    const root = mkdtempSync(join(tmpdir(), "bbr-changelog-"));
    t.after(() => rmSync(root, { recursive: true, force: true }));
    mkdirSync(join(root, "scripts"));
    const script = join(root, "scripts", "generate-changelog-md.mjs");
    const target = join(root, "changelog.md");
    copyFileSync(new URL("./generate-changelog-md.mjs", import.meta.url), script);
    writeFileSync(join(root, "changelog.json"), JSON.stringify(input));
    writeFileSync(target, "previous\r\n");
    const result = spawnSync(process.execPath, [script], { encoding: "utf8" });
    return { ...result, markdown: readFileSync(target, "utf8") };
};

test("keeps acronyms and line endings and skips blank migration lines", (t) => {
    const { status, stderr, markdown } = run(t, journal);
    assert.equal(status, 0, stderr);
    assert.match(markdown, /Fixed\*\* — API fixes/);
    assert.ok(markdown.includes("\r\n  - BEFORE: old\r\n  - AFTER: new"));
    assert.doesNotMatch(markdown, /\r\r| {2}- \r/);
});

for (const [name, versions, error] of [
    ["empty versions", [], /versions/],
    ["invalid calendar date", [{ ...version, date: "2026-02-29" }], /invalid date/],
    ["duplicate version", [version, { ...version, date: "2026-01-01" }], /must not follow/],
    ["invalid record", [{ ...version, changes: [null] }], /v2\.0\.0\.changes\[0\] must be an object/],
    ["invalid flag", [{ ...version, changes: [{ ...change, breaking: "false" }] }], /must be a boolean/],
    ["reversed migration", [{ ...version, changes: [{ ...change, breakingDescription: "Reason\nAFTER: new\nBEFORE: old" }] }], /in order/]
]) {
    test(`rejects ${name} before writing`, (t) => {
        const { status, stderr, markdown } = run(t, { ...journal, versions });
        assert.equal(status, 1);
        assert.match(stderr, error);
        assert.equal(markdown, "previous\r\n");
    });
}
