import { test } from "node:test";
import assert from "node:assert/strict";
import {
    readdirSync,
    symlinkSync,
    existsSync,
    mkdtempSync,
    writeFileSync,
    readFileSync,
    renameSync,
    rmSync
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { progress, updateProgress } from "../scripts/progress.mjs";
test("keeps the dependency queue and OpenSpec checklist in sync", () => {
    // A literal $& in a task title must survive a status replacement.
    const plan = [
        "| [ ] | DOC-01 | P10 | Price $& | — |",
        "| [ ] | DOC-02 | P0 | A | DOC-01 |",
        "| [~] | DOC-03 | P0 | B | — |",
        "| [ ] | DOC-04 | P0 | C | DOC-03 |",
        "| [ ] | DOC-05 | P1 | D | — |",
        "| [ ] | DOC-06 | P2 | E | — |"
    ].join("\n");
    const tasks = "- [ ] 1.1 DOC-01 Price\n- [ ] 1.2 DOC-02 A";
    assert.throws(() => progress(plan, tasks, ["DOC-02"]), /Blocked/);
    assert.throws(() => progress(plan, tasks, ["DOC-03"]), /Excluded task: DOC-03/);
    assert.throws(() => progress(plan, tasks, ["DOC-04"]), /Blocked DOC-04 by DOC-03 \(excluded\)/);
    assert.throws(() => progress(plan, "", ["DOC-01"]), /OpenSpec/);
    const result = progress(plan, tasks, ["DOC-01", "DOC-02"]);
    assert.equal(result.messages[0], "Ready: DOC-05, DOC-06, DOC-01");
    assert.equal(result.messages[1], "After DOC-01 ready: DOC-02, DOC-05, DOC-06");
    assert.throws(() => progress(plan, tasks, ["DOC-99"]), /Unknown task: DOC-99/);
    assert.throws(() => progress(plan, tasks + "\n" + tasks, ["DOC-01"]), /OpenSpec/);
    assert.throws(() => progress(plan, tasks.replace("1.2", "1.9"), []), /number mismatch: 1.9 for DOC-02/);
    assert.throws(() => progress(plan, tasks + "\n" + tasks, []), /Duplicate OpenSpec task/);
    const updateFirst = (status, dep) =>
        plan.replace(/^\| .*?\| DOC-01 \|.*$/m, () => `| [${status}] | DOC-01 | P10 | Price $& | ${dep} |`);
    for (const broken of [updateFirst("X", "—"), updateFirst(" ", "DOC-99"), updateFirst(" ", "see DOC-02")])
        assert.throws(() => progress(broken, tasks, []), /Invalid/, broken);
    assert.throws(() => progress(updateFirst(" ", "DOC-02"), tasks, []), /cycle: DOC-01 -> DOC-02 -> DOC-01/);
    assert.ok(result.plan.startsWith("| [x] | DOC-01 | P10 | Price $& |"));
    assert.ok(result.tasks.includes("- [x] 1.2 DOC-02"));
});
function fixture(t) {
    const dir = mkdtempSync(join(tmpdir(), "bbr-progress-"));
    t.after(() => rmSync(dir, { recursive: true, force: true, maxRetries: 3 }));
    const ideas = join(dir, "ideas.md"),
        tasks = join(dir, "tasks.md");
    const first = "| [ ] | DOC-01 | P0 | A | — |",
        second = "- [ ] 1.1 DOC-01";
    writeFileSync(ideas, first);
    writeFileSync(tasks, second);
    return { dir, ideas, tasks, first, second };
}
test("stages both checklists and rolls back a failed second replacement", (t) => {
    const { dir, ideas, tasks, first, second } = fixture(t);
    assert.throws(
        () =>
            updateProgress(ideas, tasks, ["DOC-01"], (from, to) => {
                if (to === tasks) throw Error("write failed");
                renameSync(from, to);
            }),
        /write failed/
    );
    assert.equal(readFileSync(ideas, "utf8"), first);
    assert.equal(readFileSync(tasks, "utf8"), second);
    updateProgress(ideas, tasks, ["DOC-01"]);
    assert.equal(readFileSync(tasks, "utf8"), "- [x] 1.1 DOC-01");
    assert.equal(readFileSync(ideas, "utf8"), first.replace("[ ]", "[x]"));
    assert.equal(existsSync(join(dir, ".bbr-progress")), false);
    assert.deepEqual(updateProgress(ideas, tasks, []).messages, ["Ready: "]);
});
test("preserves both originals and reports both errors if rollback fails", (t) => {
    const { dir, ideas, tasks, first, second } = fixture(t);
    let installed = false;
    assert.throws(
        () =>
            updateProgress(ideas, tasks, ["DOC-01"], (from, to) => {
                if (to === tasks) throw Error("write failed");
                if (installed && to === ideas) throw Error("rollback failed");
                renameSync(from, to);
                installed = true;
            }),
        (error) =>
            error instanceof AggregateError &&
            error.cause?.message === "write failed" &&
            error.errors.some((item) => item.message === "rollback failed")
    );
    assert.equal(readFileSync(join(dir, ".bbr-progress", "ideas.old"), "utf8"), first);
    assert.equal(readFileSync(join(dir, ".bbr-progress", "tasks.old"), "utf8"), second);
    assert.throws(() => updateProgress(ideas, tasks, []), /interrupted/);
});
test("preserves an edit made between the two replacements", (t) => {
    const { ideas, tasks, first } = fixture(t);
    assert.throws(
        () =>
            updateProgress(ideas, tasks, ["DOC-01"], (from, to) => {
                renameSync(from, to);
                if (to === ideas && readFileSync(to, "utf8") !== first) writeFileSync(tasks, "edited");
            }),
        /File changed/
    );
    assert.equal(readFileSync(ideas, "utf8"), first);
    assert.equal(readFileSync(tasks, "utf8"), "edited");
});
test("preserves blank lines and CRLF while updating a plan", () => {
    const plan = "| [ ] | DOC-01 | P0 | A | — |  \r\n\r\nNext\r\n";
    assert.equal(progress(plan, "- [ ] 1.1 DOC-01", ["DOC-01"]).plan, plan.replace("[ ]", "[x]"));
});
test("marks the matched plan row even if a prose example contains the same text", () => {
    const row = "| [ ] | DOC-01 | P0 | A | — |";
    const prefix = "Example: " + row + "\n";
    assert.equal(
        progress(prefix + row, "- [ ] 1.1 DOC-01", ["DOC-01"]).plan,
        prefix + row.replace("[ ]", "[x]")
    );
});
test("rejects links before replacing either progress file", (t) => {
    const { dir, ideas, tasks, first, second } = fixture(t);
    const link = join(dir, "linked.md");
    try {
        symlinkSync(tasks, link, "file");
    } catch (error) {
        const unsupported = ["EPERM", "EACCES", "ENOTSUP", "ENOSYS"];
        if (process.platform === "win32") unsupported.push("UNKNOWN");
        if (!unsupported.includes(error.code)) throw error;
        return t.skip("File symlink unavailable on " + process.platform + ": " + error.code);
    }
    const before = readdirSync(dir).sort();
    assert.throws(() => updateProgress(ideas, link, ["DOC-01"]), /regular progress file/);
    assert.equal(readFileSync(ideas, "utf8"), first);
    assert.equal(readFileSync(tasks, "utf8"), second);
    assert.deepEqual(readdirSync(dir).sort(), before);
});
test("rejects a directory in place of a progress file", (t) => {
    const { dir, ideas, first } = fixture(t);
    const before = readdirSync(dir).sort();
    assert.throws(() => updateProgress(ideas, dir, ["DOC-01"]), /regular progress file/);
    assert.deepEqual(readdirSync(dir).sort(), before);
    assert.equal(readFileSync(ideas, "utf8"), first);
});
test("preserves both originals if a move reports a late failure", (t) => {
    for (const late of [1, 2]) {
        const { dir, ideas, tasks, first, second } = fixture(t);
        let moves = 0;
        assert.throws(
            () =>
                updateProgress(ideas, tasks, ["DOC-01"], (from, to) => {
                    renameSync(from, to);
                    if (++moves === late) throw Error("late failure");
                }),
            /Originals in/
        );
        assert.equal(readFileSync(join(dir, ".bbr-progress", "ideas.old"), "utf8"), first);
        assert.equal(readFileSync(join(dir, ".bbr-progress", "tasks.old"), "utf8"), second);
        assert.throws(() => updateProgress(ideas, tasks, []), /interrupted/);
    }
});

test("diagnoses inconsistent checklists and dependencies without blocking independent tasks", () => {
    const plan = [
        "| [~] | DOC-01 | P0 | A | — |",
        "| [ ] | DOC-02 | P0 | B | DOC-01 |",
        "| [ ] | DOC-03 | P0 | C | — |"
    ].join("\n");
    const tasks = "- [ ] 1.2 DOC-02\n- [ ] 1.3 DOC-03";
    const result = progress(plan, tasks, ["DOC-03"]);
    assert.ok(result.messages.includes("Excluded dependencies for DOC-02: DOC-01"));
    assert.ok(result.plan.includes("[x] | DOC-03"));
    assert.throws(() => progress(result.plan, tasks, []), /no pending plan row: DOC-03/);
    assert.throws(() => progress(plan, "- [ ] 1.4 DOC-04", []), /no pending plan row: DOC-04/);
    assert.throws(() => progress(plan, "- [ ] 1.1 DOC-01", []), /no pending plan row: DOC-01/);
    assert.throws(
        () => progress(plan.replace("[ ]", "[x]"), "", []),
        /Completed task DOC-02.*DOC-01 \(excluded\)/
    );
});

test("retains both originals after partial replacement and late rollback errors", (t) => {
    for (const step of ["ideas", "tasks", "rollback"]) {
        const { dir, ideas, tasks, first, second } = fixture(t);
        const partial = new Error("partial replacement");
        const install = new Error("install failed");
        const late = new Error("late rollback failure");
        let saved = false;
        const replace = (from, to) => {
            if (to === (step === "ideas" ? ideas : tasks) && step !== "rollback") {
                writeFileSync(to, readFileSync(from));
                throw partial;
            }
            if (to === tasks) throw install;
            renameSync(from, to);
            if (saved) throw late;
            saved = true;
        };
        assert.throws(
            () => updateProgress(ideas, tasks, ["DOC-01"], replace),
            (error) => {
                assert.ok(error instanceof AggregateError);
                if (step === "rollback") {
                    assert.match(error.message, /Progress recovery needed/);
                    assert.equal(error.cause, install);
                    assert.ok(error.errors.includes(late));
                    assert.equal(readFileSync(tasks, "utf8"), second);
                    assert.equal(readFileSync(ideas, "utf8"), first);
                } else {
                    assert.match(error.message, /Originals in/);
                    assert.equal(error.cause, partial);
                    assert.ok(error.errors.some((item) => /File changed/.test(item.message)));
                }
                return true;
            },
            step
        );
        assert.equal(readFileSync(join(dir, ".bbr-progress", "ideas.old"), "utf8"), first);
        assert.equal(readFileSync(join(dir, ".bbr-progress", "tasks.old"), "utf8"), second);
    }
});
test("rejects duplicate OpenSpec IDs across statuses before editing", (t) => {
    const { dir, ideas, tasks, first, second } = fixture(t);
    const duplicate = second + "\n- [x] 1.1 DOC-01";
    writeFileSync(tasks, duplicate);
    assert.throws(() => updateProgress(ideas, tasks, ["DOC-01"]), /Duplicate OpenSpec task/);
    assert.equal(readFileSync(ideas, "utf8"), first);
    assert.equal(readFileSync(tasks, "utf8"), duplicate);
    assert.ok(!existsSync(join(dir, ".bbr-progress")));
    assert.throws(() => progress(first, "- [x] 1.1 DOC-01", []), /status mismatch/);
});

test("distinguishes cleanup failure after an update from a failed update", (t) => {
    const cleanup = new Error("cleanup failed");
    const install = new Error("install failed");
    const remove = () => {
        throw cleanup;
    };
    for (const success of [true, false]) {
        const { ideas, tasks, first, second } = fixture(t);
        const move = success
            ? renameSync
            : () => {
                  throw install;
              };
        assert.throws(
            () => updateProgress(ideas, tasks, ["DOC-01"], move, remove),
            (error) =>
                success
                    ? error.code === "PROGRESS_UPDATED_CLEANUP_FAILED" && error.cause === cleanup
                    : error instanceof AggregateError &&
                      error.cause === install &&
                      error.errors.includes(cleanup)
        );
        assert.equal(readFileSync(ideas, "utf8"), success ? first.replace("[ ]", "[x]") : first);
        assert.equal(readFileSync(tasks, "utf8"), success ? second.replace("[ ]", "[x]") : second);
        assert.throws(() => updateProgress(ideas, tasks, []), /interrupted/);
    }
});
