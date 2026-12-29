import {
    lstatSync,
    statSync,
    chmodSync,
    readFileSync,
    writeFileSync,
    mkdirSync,
    existsSync,
    renameSync,
    rmSync
} from "node:fs";
import { dirname, join, resolve } from "node:path";
import { isEntryPoint } from "./entry-point.mjs";

export function progress(plan, tasks, ids) {
    const rows = [
        ...plan.matchAll(/^\| \[([^\]\r\n]*)\] \| (DOC-\d+) \| P(\d+) \| [^|\r\n]+\| ([^|\r\n]+) \|[ \t]*$/gm)
    ].map((match) => {
        const [line, status, id, priority, deps] = match;
        if (![" ", "x", "~"].includes(status)) throw new Error("Invalid status for " + id);
        if (!/^(?:—|DOC-\d+(?:,\s*DOC-\d+)*)$/.test(deps))
            throw new Error("Invalid dependency list for " + id);
        return {
            index: match.index,
            line,
            status,
            id,
            priority: Number(priority),
            deps: deps === "—" ? [] : deps.split(/,\s*/)
        };
    });
    const names = new Set(rows.map((r) => r.id));
    if (!rows.length || names.size !== rows.length) throw new Error("Missing or duplicate plan rows");
    for (const row of rows)
        for (const dep of row.deps)
            if (!names.has(dep) || row.id === dep)
                throw new Error("Invalid dependency " + dep + " for " + row.id);
    const graph = new Map(rows.map((row) => [row.id, row.deps]));
    const visited = new Set(),
        active = new Set();
    function visit(id) {
        if (visited.has(id)) return;
        if (active.has(id)) throw new Error("Dependency cycle: " + [...active, id].join(" -> "));
        active.add(id);
        for (const dep of graph.get(id)) visit(dep);
        active.delete(id);
        visited.add(id);
    }
    for (const id of names) visit(id);
    const done = new Set(rows.filter((r) => r.status === "x").map((r) => r.id));
    const excluded = new Set(rows.filter((r) => r.status === "~").map((r) => r.id));
    const describeMissing = (deps) =>
        deps.map((dep) => (excluded.has(dep) ? dep + " (excluded)" : dep)).join(", ");
    for (const row of rows) {
        if (!done.has(row.id)) continue;
        const missing = row.deps.filter((dep) => !done.has(dep));
        if (missing.length)
            throw new Error(
                "Completed task " + row.id + " has unmet dependencies: " + describeMissing(missing)
            );
    }
    const pending = rows.filter((r) => r.status === " ").sort((a, b) => a.priority - b.priority);
    const ready = () => pending.filter((r) => !done.has(r.id) && r.deps.every((dep) => done.has(dep)));
    let queue = ready();
    const list = () => queue.map((r) => r.id).join(", ");
    const messages = ["Ready: " + list()];
    const open = new Map();
    const seen = new Set();
    for (const match of tasks.matchAll(/^- \[([ x~])\] 1\.(\d+) (DOC-\d+)(?=\s|$)/gm)) {
        const [, status, number, id] = match;
        if (number !== String(Number(id.slice(4))))
            throw new Error("OpenSpec number mismatch: 1." + number + " for " + id);
        if (seen.has(id)) throw new Error("Duplicate OpenSpec task: " + id);
        seen.add(id);
        if (status !== " ") {
            if (!(status === "x" ? done : excluded).has(id))
                throw new Error("OpenSpec status mismatch: " + id);
            continue;
        }
        if (!names.has(id) || done.has(id) || excluded.has(id))
            throw new Error("OpenSpec task has no pending plan row: " + id);
        open.set(id, match);
    }
    const mark = (text, index, line) =>
        text.slice(0, index) + line.replace("[ ]", "[x]") + text.slice(index + line.length);
    for (const id of ids) {
        const row = queue.find((r) => r.id === id);
        if (!row) {
            const blocked = rows.find((item) => item.id === id);
            if (!blocked) throw new Error("Unknown task: " + id);
            if (blocked.status === "~") throw new Error("Excluded task: " + id);
            const missing = blocked.deps.filter((dep) => !done.has(dep));
            if (missing.length) {
                throw new Error("Blocked " + id + " by " + describeMissing(missing));
            }
            throw new Error("Already handled: " + id);
        }
        const task = open.get(id);
        if (!task) throw new Error("Expected one matching open OpenSpec task for " + id);
        // Both markers have the same width, so offsets stay valid for the whole batch.
        plan = mark(plan, row.index, row.line);
        tasks = mark(tasks, task.index, task[0]);
        done.add(id);
        queue = ready();
        messages.push("After " + id + " ready: " + list());
    }
    for (const row of pending) {
        const skipped = row.deps.filter((dep) => excluded.has(dep));
        if (skipped.length) messages.push("Excluded dependencies for " + row.id + ": " + skipped.join(", "));
    }
    return { plan, tasks, messages };
}

// Prepare both replacements before changing either file. Preserve recovery data after an interrupted write.
export function updateProgress(ideas, tasks, ids, replace = renameSync, remove = rmSync) {
    const temp = join(dirname(ideas), ".bbr-progress");
    const interrupted = () => new Error("Check interrupted progress update in " + temp);
    if (existsSync(temp)) throw interrupted();
    const regular = (path) => {
        const info = lstatSync(path, { throwIfNoEntry: false });
        if (!info) throw new Error("Missing progress file: " + path);
        if (!info.isFile()) throw new Error("Expected regular progress file: " + path);
        return info;
    };
    const ideasInfo = regular(ideas);
    const tasksInfo = regular(tasks);
    const original = readFileSync(ideas, "utf8");
    const prior = readFileSync(tasks, "utf8");
    const next = progress(original, prior, ids);
    if (!ids.length) return next;
    if (ideasInfo.dev !== tasksInfo.dev) throw new Error("Progress files must be on the same filesystem");
    try {
        mkdirSync(temp, { mode: 0o700 });
    } catch (error) {
        if (error.code === "EEXIST") throw interrupted();
        throw error;
    }
    // Keep both originals while the outcome of an installation or rollback is uncertain.
    let keep = false;
    const file = (name) => join(temp, name);
    const stage = (name, content, info) => {
        const path = file(name);
        writeFileSync(path, content, { flag: "wx", flush: true, mode: info.mode & 0o777 });
        if (process.platform !== "win32") {
            const written = statSync(path);
            if (written.uid !== info.uid || written.gid !== info.gid)
                throw new Error("Progress update would change ownership");
            chmodSync(path, info.mode & 0o777);
        }
    };
    const unchanged = (path, content, expected) => {
        const current = regular(path);
        if (
            (expected &&
                ["dev", "ino", "mode", "uid", "gid"].some((key) => current[key] !== expected[key])) ||
            readFileSync(path, "utf8") !== content
        )
            throw new Error("File changed during progress update: " + path);
    };
    // Preserve uncertain updates for manual inspection. Successful writes are never retried here.
    const cleanUp = (failure) => {
        if (keep) return;
        try {
            remove(temp, { recursive: true, force: true, maxRetries: 3 });
        } catch (cleanup) {
            if (failure)
                throw new AggregateError(
                    [failure, cleanup],
                    "Progress update and cleanup failed at " + temp,
                    {
                        cause: failure
                    }
                );
            const error = new Error("Progress updated. Inspect remaining files at " + temp, {
                cause: cleanup
            });
            error.code = "PROGRESS_UPDATED_CLEANUP_FAILED";
            throw error;
        }
    };
    try {
        stage("ideas.old", original, ideasInfo);
        stage("tasks.old", prior, tasksInfo);
        stage("ideas.new", next.plan, ideasInfo);
        stage("tasks.new", next.tasks, tasksInfo);
        unchanged(tasks, prior, tasksInfo);
        unchanged(ideas, original, ideasInfo);
        // A custom move may report a failure after consuming its source.
        // Retain both originals when the outcome of either move is uncertain.
        const install = (name, destination, before, info) => {
            const staged = file(name);
            try {
                replace(staged, destination);
            } catch (error) {
                keep = true;
                if (existsSync(staged)) {
                    try {
                        unchanged(destination, before, info);
                        keep = false;
                    } catch (verification) {
                        throw new AggregateError(
                            [error, verification],
                            "Check " + destination + ". Originals in " + temp,
                            { cause: error }
                        );
                    }
                    throw error;
                }
                throw new Error(
                    "Check progress files after move to " + destination + ". Originals in " + temp,
                    { cause: error }
                );
            }
        };
        install("ideas.new", ideas, original, ideasInfo);
        try {
            unchanged(tasks, prior, tasksInfo);
            install("tasks.new", tasks, prior, tasksInfo);
        } catch (error) {
            if (keep) throw error;
            try {
                unchanged(ideas, next.plan);
                // Keep both originals intact even if rollback reports a late failure.
                stage("rollback", original, ideasInfo);
                replace(file("rollback"), ideas);
            } catch (rollback) {
                keep = true;
                throw new AggregateError([error, rollback], "Progress recovery needed in " + temp, {
                    cause: error
                });
            }
            throw error;
        }
    } catch (error) {
        cleanUp(error);
        throw error;
    }
    cleanUp();
    return next;
}
if (isEntryPoint(import.meta)) {
    const ideas = resolve(import.meta.dirname, "../docs/ideas.md");
    const tasks = resolve(import.meta.dirname, "../openspec/changes/documentation-workbench/tasks.md");
    if (!existsSync(tasks))
        throw new Error(
            "Missing documentation-workbench checklist at " +
                tasks +
                ". Check whether the OpenSpec change was archived."
        );
    console.log(updateProgress(ideas, tasks, process.argv.slice(2)).messages.join("\n"));
}
