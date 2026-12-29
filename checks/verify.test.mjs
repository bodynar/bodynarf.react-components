import { backupPath, publishVersion } from "../scripts/publish-version.mjs";
import {
    readdirSync,
    symlinkSync,
    renameSync,
    readFileSync,
    mkdtempSync,
    mkdirSync,
    writeFileSync,
    existsSync,
    rmSync
} from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve, relative } from "node:path";
import { validatePatterns } from "../scripts/patterns.mjs";
import { inside, isValidCatalog, loadCatalog, patternList } from "../scripts/load-catalog.mjs";
import { test } from "node:test";
import assert from "node:assert/strict";
import { checkLinks, checkEntry, readRecord, indexedFiles } from "../scripts/verify.mjs";

function temporaryDirectory(t, prefix) {
    const dir = mkdtempSync(join(tmpdir(), prefix));
    t.after(() => rmSync(dir, { recursive: true, force: true, maxRetries: 3 }));
    return dir;
}

const entry = {
    kind: "component",
    name: "Button",
    purpose: "Run",
    version: "2.0.0",
    schema: 1,
    importStatement: "import {Button} from 'package';",
    properties: [{ name: "caption" }],
    constraints: [],
    accessibility: [],
    related: []
};
const verify = (e) => checkEntry(e, entry, entry.version);
test("rejects stale props, incompatible versions and wrong imports", () => {
    verify(entry);
    for (const invalid of [{ kind: "typo" }, { patterns: {} }, { examples: [{}] }])
        assert.throws(() => verify({ ...entry, ...invalid }), /incomplete/);
    assert.throws(
        () => verify({ ...entry, examples: [{ id: "bad.id", path: "examples/bad.id.tsx" }] }),
        /incomplete/
    );
    assert.throws(
        () => verify({ ...entry, properties: [{ name: "stale" }] }),
        /catalog\.json.*stale properties/
    );
    for (const path of [
        "",
        "../button.tsx",
        resolve("examples/button.tsx"),
        "examples/.",
        "examples/other.tsx"
    ]) {
        assert.throws(() => verify({ ...entry, examples: [{ id: "button", path }] }), /incomplete/);
    }
    assert.throws(() => verify({ ...entry, version: "1.0.0" }), /catalog\.json.*version/);
    assert.throws(() => verify({ ...entry, importStatement: "wrong" }), /catalog\.json.*import/);
});
test("rejects malformed or missing links", () => {
    assert.throws(() => checkLinks("file.md", "[bad](%ZZ)", () => true), /invalid encoded link/);
    assert.equal(inside("root", "file"), resolve("root", "file"));
    assert.throws(
        () => checkLinks("file.md", "[missing](other.md)", () => false),
        /file.md.*broken link other.md/
    );
});
test("confines generated links and files to their roots", () => {
    assert.throws(() => inside("root", "../secret"), /outside/);
    assert.throws(() => loadCatalog("../2.0.0"), /Unknown version/);
    assert.throws(() => checkLinks("file.md", '[test](../escape.md "example")', () => true), /outside/);
    checkLinks(
        "file.md",
        "[here](#section) [remote](https://example.org) [ok](page.md?x=1#test) [self](?key=value)",
        (file) => file.endsWith("page.md")
    );
});
test("distinguishes pattern manifest errors", () => {
    const item = {
        id: "test",
        title: "Test",
        related: ["Button"],
        data: "Test",
        usage: "Click",
        states: "None"
    };
    const names = new Set(["Button"]);
    assert.throws(() => patternList({}, "invalid"), /requested pattern version/);
    assert.throws(() => patternList({}, "2.0.0"), /version mismatch/);
    for (const [patterns, reason] of [
        [[], /empty/],
        [[{ id: "../" }], /Invalid pattern id/],
        [[item, item], /Duplicate pattern id/]
    ])
        assert.throws(() => patternList({ version: "2.0.0", patterns }, "2.0.0"), reason);
    validatePatterns([item], names);
    for (const rows of [
        [],
        [item, { ...item }],
        [{ ...item, id: "../test" }],
        [{ ...item, related: ["Missing"] }],
        [{ ...item, title: "" }]
    ])
        assert.throws(() => validatePatterns(rows, names), /pattern|unknown export/i, JSON.stringify(rows));
});
test("rebuild removes stale generated examples only in the selected version and restores a failed swap", (t) => {
    const root = temporaryDirectory(t, "bbr-version-");
    const target = join(root, "public", "ai", "2.0.0");
    const source = join(root, "new");
    mkdirSync(target, { recursive: true });
    mkdirSync(source);
    const previous = sampleCatalog({ revision: "old" });
    writeFileSync(join(target, "catalog.json"), previous);
    writeFileSync(join(source, "catalog.json"), sampleCatalog({ revision: "new" }));
    writeFileSync(join(target, "obsolete.tsx"), "");
    const adjacent = join(root, "public", "ai", "1.9.0");
    mkdirSync(adjacent);
    writeFileSync(join(adjacent, "obsolete.tsx"), "keep");
    const backup = backupPath(root, "2.0.0");
    renameSync(target, backup);
    assert.throws(
        () => publishVersion(join(root, "missing"), join(root, "public", "ai"), "2.0.0", root),
        /unrecognised/
    );
    assert.ok(existsSync(join(target, "obsolete.tsx")));
    assert.equal(readFileSync(join(target, "catalog.json"), "utf8"), previous);
    assert.ok(!existsSync(backup));
    publishVersion(source, join(root, "public", "ai"), "2.0.0", root);
    assert.ok(!existsSync(join(target, "obsolete.tsx")));
    assert.equal(readFileSync(join(adjacent, "obsolete.tsx"), "utf8"), "keep");
    assert.ok(!existsSync(backup));
});
test("corrupt JSON diagnostics identify the affected file", (t) => {
    const dir = temporaryDirectory(t, "bbr-json-");
    const file = join(dir, "tokens.json");
    const read = () => readRecord(file);
    writeFileSync(file, "{");
    assert.throws(read, /tokens\.json: invalid JSON syntax/);
    for (const data of ["null", "[]"]) {
        writeFileSync(file, data);
        assert.throws(read, { name: "TypeError", message: /tokens\.json: expected a JSON object/ });
    }
});
test("copies a staged tree without consuming its source", (t) => {
    const source = temporaryDirectory(t, "bbr-staged-");
    const dir = temporaryDirectory(t, "bbr-verify-");
    const data = sampleCatalog();
    writeFileSync(join(source, "catalog.json"), data);
    publishVersion(source, join(dir, "public", "ai"), "2.0.0", dir);
    assert.ok(existsSync(join(source, "catalog.json")));
    assert.equal(readFileSync(join(dir, "public", "ai", "2.0.0", "catalog.json"), "utf8"), data);
});
test("rejects a null catalog and mismatched recovery directory", (t) => {
    const root = temporaryDirectory(t, "bbr-catalog-");
    const target = join(root, "2.0.0");
    mkdirSync(target);
    writeFileSync(join(target, "catalog.json"), "null");
    assert.throws(() => loadCatalog("2.0.0", root), { name: "CatalogError" });
    const backup = backupPath(root, "2.0.0");
    mkdirSync(backup);
    writeFileSync(join(backup, "catalog.json"), '{"version":"1.0.0"}');
    assert.throws(
        () => publishVersion(join(root, "unused"), join(root, "public", "ai"), "2.0.0", root),
        /Inspect recovery directory/
    );
    assert.ok(existsSync(join(backup, "catalog.json")));
});
test("checks link spelling and case even on Windows", (t) => {
    const root = temporaryDirectory(t, "bbr-links-");
    const file = join(root, "readme.md");
    writeFileSync(join(root, "migration.md"), "");
    assert.throws(() => indexedFiles(join(root, "missing"))(file), /Cannot index.*missing/);
    const exists = indexedFiles(root);
    checkLinks(file, "[guide](./migration.md#1-install-and-build)", exists);
    assert.throws(
        () => checkLinks(file, "[guide](MIGRATION.md#1-install-and-build)", exists),
        /broken link MIGRATION/
    );
});
test("preserves malformed recovery data outside the public directory", (t) => {
    const work = temporaryDirectory(t, "bbr-restore-");
    const root = join(work, "public", "ai");
    const version = "2.0.0";
    const target = join(root, version);
    const backup = backupPath(work, version);
    const source = join(work, "source");
    for (const dir of [backup, source]) {
        mkdirSync(dir);
        writeFileSync(join(dir, "catalog.json"), dir === backup ? "{" : sampleCatalog());
    }
    assert.throws(
        () => publishVersion(source, root, version, work),
        (e) =>
            /Inspect recovery/.test(e.message) && /catalog\.json: invalid JSON syntax/.test(e.cause?.message)
    );
    assert.ok(existsSync(backup));
    mkdirSync(target);
    writeFileSync(join(target, "catalog.json"), sampleCatalog());
    assert.throws(() => publishVersion(join(work, "missing"), root, version, work), /unrecognised/);
    assert.equal(readFileSync(join(backup, "catalog.json"), "utf8"), "{");
    publishVersion(source, root, version, work);
    assert.deepEqual(readdirSync(root), [version]);
    const files = readdirSync(work, { recursive: true, withFileTypes: true }).filter(
        (item) =>
            item.isFile() &&
            item.name === "catalog.json" &&
            relative(work, item.parentPath).startsWith("recovery-")
    );
    assert.equal(files.length, 1, "Expected a single preserved backup");
    assert.equal(readFileSync(join(files[0].parentPath, files[0].name), "utf8"), "{");
});
test("blocks accidental inclusion of legacy backups in public", (t) => {
    const work = temporaryDirectory(t, "bbr-legacy-");
    const root = join(work, "public", "ai");
    const old = join(root, ".bbr-previous-2.0.0");
    mkdirSync(old, { recursive: true });
    assert.throws(() => publishVersion(join(work, "unused"), root, "2.0.0", work), /legacy/);
    assert.ok(existsSync(old));
});
const catalogVersion = "2.0.0";
function sampleCatalog(extra = {}) {
    return JSON.stringify({
        version: catalogVersion,
        schema: 1,
        entries: [{ id: "button", name: "Button", kind: "component" }],
        ...extra
    });
}

test("preserves the backup when the installed catalog or the next build is incomplete", (t) => {
    const work = temporaryDirectory(t, "bbr-preserve-");
    const root = join(work, "public", "ai");
    const version = "2.0.0";
    const target = join(root, version);
    const backup = backupPath(work, version);
    const source = join(work, "source");
    for (const dir of [backup, target, source]) mkdirSync(dir, { recursive: true });
    const saved = sampleCatalog({ revision: "known-good" });
    writeFileSync(join(backup, "catalog.json"), saved);
    writeFileSync(join(source, "catalog.json"), sampleCatalog());
    writeFileSync(join(target, "catalog.json"), sampleCatalog({ entries: [] }));
    assert.throws(() => publishVersion(source, root, version, work), /unrecognised/);
    assert.equal(readFileSync(join(backup, "catalog.json"), "utf8"), saved);
    writeFileSync(join(target, "catalog.json"), sampleCatalog());
    assert.throws(() => publishVersion(join(work, "missing"), root, version, work), /unrecognised/);
    assert.equal(readFileSync(join(backup, "catalog.json"), "utf8"), saved);
    for (const step of ["save", "install", "after save"]) {
        const failure = new Error("Simulated failure during " + step);
        let rollbackPath;
        const failMove = (from, to) => {
            if (from === target) {
                if (step === "save") throw failure;
                rollbackPath = to;
            } else if (step === "install" && to === target && from !== rollbackPath) {
                throw failure;
            }
            renameSync(from, to);
            if (step === "after save" && from === target) throw failure;
        };
        assert.throws(
            () => publishVersion(source, root, version, work, failMove),
            (error) => error === failure,
            step
        );
        assert.equal(readFileSync(join(backup, "catalog.json"), "utf8"), saved);
        assert.equal(readFileSync(join(target, "catalog.json"), "utf8"), sampleCatalog());
    }
    publishVersion(source, root, version, work);
    assert.equal(loadCatalog(version, root).entries.length, 1);
    assert.ok(!existsSync(backup));
});
test("rejects recovery storage inside public and old public backups", (t) => {
    const work = temporaryDirectory(t, "bbr-paths-");
    const root = join(work, "public", "ai");
    const source = join(work, "source");
    for (const dir of [root, join(root, "tmp"), join(work, "public", "tmp")])
        assert.throws(() => publishVersion(source, root, "2.0.0", dir), /outside public/);
    assert.ok(!existsSync(join(work, "public", "tmp")));
    mkdirSync(join(work, "public"), { recursive: true });
    const legacy = join(work, "public", ".bbr-backup-test");
    mkdirSync(legacy);
    assert.throws(() => publishVersion(source, root, "2.0.0", work), /legacy/);
    assert.ok(existsSync(legacy));
});
test("rejects malformed or linked staging without replacing the current catalog", (t) => {
    const work = temporaryDirectory(t, "bbr-stage-");
    const root = join(work, "public", "ai");
    const target = join(root, "2.0.0");
    const source = join(work, "source");
    mkdirSync(target, { recursive: true });
    mkdirSync(source);
    const original = sampleCatalog({ revision: "installed" });
    writeFileSync(join(target, "catalog.json"), original);
    writeFileSync(join(source, "catalog.json"), sampleCatalog({ entries: [] }));
    assert.throws(() => publishVersion(source, root, "2.0.0", work), /unrecognised/);
    writeFileSync(join(source, "catalog.json"), sampleCatalog());
    symlinkSync(target, join(source, "linked"), process.platform === "win32" ? "junction" : "dir");
    assert.throws(() => publishVersion(source, root, "2.0.0", work), /Unexpected staged/);
    assert.equal(readFileSync(join(target, "catalog.json"), "utf8"), original);
});
test("checks links with spaces but ignores link examples inside code", () => {
    checkLinks("file.md", "[text](<my file.md>)", (file) => file === resolve("my file.md"));
    assert.throws(() => checkLinks("file.md", "[bad](<my file.md>)", () => false), /broken link/);
    assert.throws(() => checkLinks("file.md", "[bad](<../my file.md>)", () => true), /outside/);
    checkLinks("file.md", "`[sample](missing.md)`\n~~~\n[bad](<not there>)\n~~~", () => false);
});
test("rejects invalid versions and overlapping staging before writing", (t) => {
    const dir = temporaryDirectory(t, "bbr-layout-");
    const root = join(dir, "public", "ai");
    const work = join(dir, "work");
    assert.equal(isValidCatalog(null, "2.0.0"), false);
    assert.equal(isValidCatalog(null, undefined), false);
    for (const version of [
        "",
        ".",
        "./2.0.0",
        "2.0.0/",
        "..\\escape",
        "2.0.0\\child",
        "../escape",
        join(dir, "absolute"),
        "2.0.0/child"
    ]) {
        assert.equal(isValidCatalog(JSON.parse(sampleCatalog({ version })), version), false);
        assert.throws(
            () => publishVersion(join(dir, "source"), root, version, work),
            /Invalid documentation version/
        );
    }
    for (const version of [undefined, null]) {
        assert.equal(isValidCatalog(JSON.parse(sampleCatalog()), version), false);
        assert.throws(
            () => publishVersion(join(dir, "source"), root, version, work),
            /Invalid documentation version/
        );
    }
    for (const source of [
        dir,
        work,
        root,
        join(root, "2.0.0"),
        backupPath(work, "2.0.0"),
        join(work, "copy-old", "catalog"),
        join(work, "recovery-old")
    ])
        assert.throws(() => publishVersion(source, root, "2.0.0", work), /Staging overlaps/);
    // These platforms apply case folding to planned paths before the directories exist.
    if (["darwin", "win32"].includes(process.platform)) {
        assert.throws(
            () => publishVersion(join(dir, "WORK", "copy-old"), root, "2.0.0", work),
            /Staging overlaps/
        );
        assert.throws(
            () => publishVersion(join(dir, "PUBLIC", "source"), root, "2.0.0", work),
            /Staging overlaps/
        );
    }
    assert.deepEqual(readdirSync(dir), []);
});
test("reports the last installed copy left by an interrupted swap before rebuilding", (t) => {
    const work = temporaryDirectory(t, "bbr-interrupted-");
    const version = "2.0.0";
    const root = join(work, "public", "ai");
    const saved = join(work, "copy-kept", "installed");
    const previous = backupPath(work, version);
    const source = join(work, "source");
    for (const dir of [saved, previous, source]) {
        mkdirSync(dir, { recursive: true });
        writeFileSync(join(dir, "catalog.json"), sampleCatalog({ revision: dir }));
    }
    assert.throws(
        () => publishVersion(source, root, version, work),
        /interrupted catalog replacement.*copy-kept/
    );
    for (const dir of [saved, previous, source])
        assert.equal(readFileSync(join(dir, "catalog.json"), "utf8"), sampleCatalog({ revision: dir }));
    assert.ok(!existsSync(join(root, version)));
});

function swapFixture(t) {
    const work = temporaryDirectory(t, "bbr-swap-");
    const root = join(work, "public", "ai");
    const version = catalogVersion;
    const target = join(root, version);
    const previous = backupPath(work, version);
    const source = join(work, "source");
    for (const dir of [target, previous, source]) {
        mkdirSync(dir, { recursive: true });
        writeFileSync(join(dir, "catalog.json"), sampleCatalog({ revision: dir }));
    }
    return { work, root, version, target, previous, source };
}
test("preserves both existing catalogs on late install errors and failed rollback", (t) => {
    for (const afterInstall of [true, false]) {
        const { work, root, version, target, previous, source } = swapFixture(t);
        let saved;
        const move = (from, to) => {
            if (from === target) {
                saved = to;
                renameSync(from, to);
                return;
            }
            if (afterInstall) renameSync(from, to);
            throw new Error("Simulated failure");
        };
        assert.throws(
            () => publishVersion(source, root, version, work, move),
            (error) =>
                typeof saved === "string" &&
                error.message.includes(saved) &&
                (afterInstall
                    ? error.cause?.message === "Simulated failure"
                    : error instanceof AggregateError)
        );
        assert.equal(readFileSync(join(saved, "catalog.json"), "utf8"), sampleCatalog({ revision: target }));
        assert.equal(
            readFileSync(join(previous, "catalog.json"), "utf8"),
            sampleCatalog({ revision: previous })
        );
        assert.equal(existsSync(target), afterInstall);
        if (afterInstall)
            assert.equal(
                readFileSync(join(target, "catalog.json"), "utf8"),
                sampleCatalog({ revision: source })
            );
    }
});
test("rejects a linked backup before writing to public", (t) => {
    const work = temporaryDirectory(t, "bbr-link-");
    const other = join(work, "other");
    mkdirSync(other);
    symlinkSync(other, backupPath(work, "2.0.0"), process.platform === "win32" ? "junction" : "dir");
    assert.throws(
        () => publishVersion(join(work, "source"), join(work, "public", "ai"), "2.0.0", work),
        /Inspect recovery/
    );
    assert.ok(!existsSync(join(work, "public")));
    assert.deepEqual(readdirSync(other), []);
});

test("reports the original error when both save and rollback fail after renaming", (t) => {
    const { work, root, version, target, previous, source } = swapFixture(t);
    const original = new Error("Late save failure");
    const move = (from, to) => {
        renameSync(from, to);
        throw from === target ? original : new Error("Late rollback failure");
    };
    assert.throws(
        () => publishVersion(source, root, version, work, move),
        (error) => error === original
    );
    for (const dir of [target, previous, source])
        assert.equal(readFileSync(join(dir, "catalog.json"), "utf8"), sampleCatalog({ revision: dir }));
    assert.ok(!readdirSync(work).some((item) => item.startsWith("copy-")));
});

test("keeps all errors if a late rollback leaves an invalid restored catalog", (t) => {
    const work = temporaryDirectory(t, "bbr-invalid-restore-");
    const root = join(work, "public", "ai");
    const version = "2.0.0";
    const target = join(root, version);
    const source = join(work, "source");
    for (const dir of [target, source]) {
        mkdirSync(dir, { recursive: true });
        writeFileSync(join(dir, "catalog.json"), sampleCatalog());
    }
    const save = new Error("save failed");
    const rollback = new Error("rollback failed");
    const move = (from, to) => {
        renameSync(from, to);
        if (from === target) throw save;
        writeFileSync(join(to, "catalog.json"), "{");
        throw rollback;
    };
    assert.throws(
        () => publishVersion(source, root, version, work, move),
        (error) =>
            error instanceof AggregateError &&
            error.cause === save &&
            error.errors.includes(rollback) &&
            error.errors.some((item) => /invalid JSON/.test(item.message)) &&
            error.message.includes(target)
    );
});

test("detects interrupted swaps with mixed-case directory prefixes", (t) => {
    const work = temporaryDirectory(t, "bbr-case-");
    const saved = join(work, "Copy-kept", "installed");
    mkdirSync(saved, { recursive: true });
    assert.throws(
        () => publishVersion(join(work, "source"), join(work, "public", "ai"), catalogVersion, work),
        /interrupted catalog replacement.*Copy-kept/
    );
    assert.ok(existsSync(saved));
});

test("retains validation and move errors if quarantine reports a late failure", (t) => {
    const { work, root, version, target, previous, source } = swapFixture(t);
    writeFileSync(join(previous, "catalog.json"), "{");
    const late = new Error("late quarantine failure");
    let preserved;
    const move = (from, to) => {
        assert.equal(from, previous);
        renameSync(from, to);
        preserved = to;
        throw late;
    };
    assert.throws(
        () => publishVersion(source, root, version, work, move),
        (error) =>
            error instanceof AggregateError &&
            /invalid JSON/.test(error.cause?.message) &&
            error.errors.includes(late)
    );
    assert.equal(typeof preserved, "string", "Expected a quarantine move");
    assert.equal(readFileSync(join(preserved, "catalog.json"), "utf8"), "{");
    assert.equal(readFileSync(join(target, "catalog.json"), "utf8"), sampleCatalog({ revision: target }));
});
