import { readFileSync, writeFileSync, mkdirSync, existsSync, renameSync, rmSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { isEntryPoint } from "./entry-point.mjs";

export function progress(plan, tasks, ids) {
    const rows = [
        ...plan.matchAll(/^\| \[([^\]\r\n]*)\] \| (DOC-\d+) \| P(\d+) \| [^|\r\n]+\| ([^|\r\n]+) \|\s*$/gm)
    ].map(([line, status, id, priority, deps]) => {
        if (![" ", "x", "~"].includes(status)) throw Error("Invalid status for " + id);
        if (!/^(?:—|DOC-\d+(?:,\s*DOC-\d+)*)$/.test(deps)) throw Error("Invalid dependency list for " + id);
        return { line, status, id, priority: Number(priority), deps: deps === "—" ? [] : deps.split(/,\s*/) };
    });
    const names = new Set(rows.map((r) => r.id));
    if (!rows.length || names.size !== rows.length) throw Error("Missing or duplicate plan rows");
    for (const row of rows)
        for (const dep of row.deps)
            if (!names.has(dep) || row.id === dep) throw Error("Invalid dependency " + dep + " for " + row.id);
    const done = new Set(rows.filter((r) => r.status === "x").map((r) => r.id));
    const pending = rows.filter((r) => r.status === " ").sort((a, b) => a.priority - b.priority);
    const ready = () => pending.filter((r) => !done.has(r.id) && r.deps.every((dep) => done.has(dep)));
    let queue = ready();
    const list = () => queue.map((r) => r.id).join(", ");
    const messages = ["Ready: " + list()];
    for (const id of ids) {
        const row = queue.find((r) => r.id === id);
        if (!row) throw Error("Blocked or already handled: " + id);
        const marker = new RegExp("^- \\[ \\] 1\\." + Number(id.slice(4)) + " " + id + "(?=\\s|$)", "gm");
        if (tasks.match(marker)?.length !== 1)
            throw Error("Expected one matching open OpenSpec task for " + id);
        plan = plan.replace(row.line, () => row.line.replace("[ ]", "[x]"));
        tasks = tasks.replace(marker, (match) => match.replace("[ ]", "[x]"));
        done.add(id);
        queue = ready();
        messages.push("After " + id + " ready: " + list());
    }
    return { plan, tasks, messages };
}

// Prepare both replacements before changing either file. Preserve recovery data after an interrupted write.
export function updateProgress(ideas, tasks, ids, replace = renameSync) {
    const temp = join(dirname(ideas), ".bbr-progress");
    if (existsSync(temp)) throw Error("Check interrupted progress update in " + temp);
    const original = readFileSync(ideas, "utf8");
    const prior = readFileSync(tasks, "utf8");
    const next = progress(original, prior, ids);
    if (!ids.length) return next;
    mkdirSync(temp);
    let keep = false;
    const file = (name) => join(temp, name);
    try {
        writeFileSync(file("ideas.old"), original);
        writeFileSync(file("tasks.old"), prior);
        writeFileSync(file("ideas.new"), next.plan);
        writeFileSync(file("tasks.new"), next.tasks);
        if (readFileSync(ideas, "utf8") !== original || readFileSync(tasks, "utf8") !== prior)
            throw Error("Plan changed while preparing progress update");
        replace(file("ideas.new"), ideas);
        try {
            replace(file("tasks.new"), tasks);
        } catch (error) {
            try {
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
        if (!keep) rmSync(temp, { recursive: true, force: true, maxRetries: 3 });
    }
    return next;
}
if (isEntryPoint(import.meta)) {
    const ideas = resolve(import.meta.dirname, "../docs/ideas.md");
    const tasks = resolve(import.meta.dirname, "../openspec/changes/documentation-workbench/tasks.md");
    console.log(updateProgress(ideas, tasks, process.argv.slice(2)).messages.join("\n"));
}
