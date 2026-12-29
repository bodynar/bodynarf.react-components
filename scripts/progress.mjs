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
        if (![" ", "x", "~"].includes(status)) throw Error("Invalid status for " + id);
        if (!/^(?:—|DOC-\d+(?:,\s*DOC-\d+)*)$/.test(deps)) throw Error("Invalid dependency list for " + id);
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
    if (!rows.length || names.size !== rows.length) throw Error("Missing or duplicate plan rows");
    for (const row of rows)
        for (const dep of row.deps)
            if (!names.has(dep) || row.id === dep) throw Error("Invalid dependency " + dep + " for " + row.id);
    const graph = new Map(rows.map((row) => [row.id, row.deps]));
    const visited = new Set(),
        active = new Set();
    function visit(id) {
        if (visited.has(id)) return;
        if (active.has(id)) throw Error("Dependency cycle: " + [...active, id].join(" -> "));
        active.add(id);
        for (const dep of graph.get(id)) visit(dep);
        active.delete(id);
        visited.add(id);
    }
    for (const id of names) visit(id);
    const done = new Set(rows.filter((r) => r.status === "x").map((r) => r.id));
    const pending = rows.filter((r) => r.status === " ").sort((a, b) => a.priority - b.priority);
    const ready = () => pending.filter((r) => !done.has(r.id) && r.deps.every((dep) => done.has(dep)));
    let queue = ready();
    const list = () => queue.map((r) => r.id).join(", ");
    const messages = ["Ready: " + list()];
    const open = new Map();
    for (const match of tasks.matchAll(/^- \[ \] 1\.(\d+) (DOC-\d+)(?=\s|$)/gm)) {
        const [, number, id] = match;
        if (number !== String(Number(id.slice(4)))) continue;
        open.set(id, open.has(id) ? null : match);
    }
    const mark = (text, index, line) =>
        text.slice(0, index) + line.replace("[ ]", "[x]") + text.slice(index + line.length);
    for (const id of ids) {
        const row = queue.find((r) => r.id === id);
        if (!row) {
            const blocked = rows.find((item) => item.id === id);
            if (blocked?.status === "~") throw Error("Excluded task: " + id);
            const missing = blocked?.deps.filter((dep) => !done.has(dep)) ?? [];
            if (missing.length) throw Error("Blocked " + id + " by " + missing.join(", "));
            throw Error("Blocked or already handled: " + id);
        }
        const task = open.get(id);
        if (!task) throw Error("Expected one matching open OpenSpec task for " + id);
        // Both markers have the same width, so offsets stay valid for the whole batch.
        plan = mark(plan, row.index, row.line);
        tasks = mark(tasks, task.index, task[0]);
        done.add(id);
        queue = ready();
        messages.push("After " + id + " ready: " + list());
    }
    return { plan, tasks, messages };
}

// Prepare both replacements before changing either file. Preserve recovery data after an interrupted write.
export function updateProgress(ideas, tasks, ids, replace = renameSync) {
    const temp = join(dirname(ideas), ".bbr-progress");
    const interrupted = () => Error("Check interrupted progress update in " + temp);
    if (existsSync(temp)) throw interrupted();
    const regular = (path) => {
        const info = lstatSync(path);
        if (!info.isFile()) throw Error("Expected regular progress file: " + path);
        return info;
    };
    const ideasInfo = regular(ideas);
    const tasksInfo = regular(tasks);
    const original = readFileSync(ideas, "utf8");
    const prior = readFileSync(tasks, "utf8");
    const next = progress(original, prior, ids);
    if (!ids.length) return next;
    if (ideasInfo.dev !== tasksInfo.dev) throw Error("Progress files must be on the same filesystem");
    try {
        mkdirSync(temp, { mode: 0o700 });
    } catch (error) {
        if (error.code === "EEXIST") throw interrupted();
        throw error;
    }
    let keep = false;
    const file = (name) => join(temp, name);
    const stage = (name, content, info) => {
        const path = file(name);
        writeFileSync(path, content, { flag: "wx", flush: true, mode: info.mode & 0o777 });
        if (process.platform !== "win32") {
            const written = statSync(path);
            if (written.uid !== info.uid || written.gid !== info.gid)
                throw Error("Progress update would change ownership");
            chmodSync(path, info.mode & 0o777);
        }
    };
    const unchanged = (path, content) => {
        regular(path);
        if (readFileSync(path, "utf8") !== content) throw Error("File changed during progress update: " + path);
    };
    try {
        stage("ideas.old", original, ideasInfo);
        stage("tasks.old", prior, tasksInfo);
        stage("ideas.new", next.plan, ideasInfo);
        stage("tasks.new", next.tasks, tasksInfo);
        unchanged(tasks, prior);
        unchanged(ideas, original);
        replace(file("ideas.new"), ideas);
        try {
            unchanged(tasks, prior);
            replace(file("tasks.new"), tasks);
        } catch (error) {
            try {
                unchanged(ideas, next.plan);
                replace(file("ideas.old"), ideas);
            } catch (rollback) {
                keep = true;
                throw new AggregateError([error, rollback], "Progress recovery needed in " + temp, {
                    cause: error
                });
            }
            throw error;
        }
    } finally {
        if (!keep) {
            try {
                rmSync(temp, { recursive: true, force: true, maxRetries: 3 });
            } catch (error) {
                console.warn("Check progress recovery files in %s: %o", temp, error);
            }
        }
    }
    return next;
}
if (isEntryPoint(import.meta)) {
    const ideas = resolve(import.meta.dirname, "../docs/ideas.md");
    const tasks = resolve(import.meta.dirname, "../openspec/changes/documentation-workbench/tasks.md");
    if (!existsSync(tasks))
        throw Error(
            "Missing documentation-workbench checklist at " +
                tasks +
                ". Check whether the OpenSpec change was archived."
        );
    console.log(updateProgress(ideas, tasks, process.argv.slice(2)).messages.join("\n"));
}
