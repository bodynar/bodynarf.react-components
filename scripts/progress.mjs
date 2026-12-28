import { readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

export function progress(plan, tasks, ids) {
    const rows = [...plan.matchAll(/^\| \[(.)\] \| (DOC-\d+) \| (P\d+) \| [^|]+\| (.+) \|/gm)];
    const done = new Set(rows.filter((r) => r[1] === "x").map((r) => r[2]));
    const ready = () =>
        rows
            .filter(
                (r) =>
                    r[1] === " " && !done.has(r[2]) && (r[4].match(/DOC-\d+/g) ?? []).every((dep) => done.has(dep))
            )
            .sort((a, b) => Number(a[3].slice(1)) - Number(b[3].slice(1)));
    const queue = () =>
        ready()
            .map((r) => r[2])
            .join(", ");
    const messages = ["Ready: " + queue()];
    for (const id of ids) {
        const row = ready().find((r) => r[2] === id);
        if (!row) throw Error("Blocked or already handled: " + id);
        const marker = "- [ ] 1." + Number(id.slice(4)) + " " + id + " ";
        if (!tasks.includes(marker) || tasks.indexOf(marker) !== tasks.lastIndexOf(marker))
            throw Error("Expected one matching open OpenSpec task for " + id);
        plan = plan.replace(row[0], () => row[0].replace("[ ]", "[x]"));
        tasks = tasks.replace(marker, () => marker.replace("[ ]", "[x]"));
        done.add(id);
        messages.push("After " + id + " ready: " + queue());
    }

    return { plan, tasks, messages };
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
    const ideas = new URL("../docs/ideas.md", import.meta.url);
    const tasks = new URL("../openspec/changes/documentation-workbench/tasks.md", import.meta.url);
    const original = readFileSync(ideas, "utf8");
    const next = progress(original, readFileSync(tasks, "utf8"), process.argv.slice(2));
    if (process.argv.length > 2) {
        writeFileSync(ideas, next.plan);
        try {
            writeFileSync(tasks, next.tasks);
        } catch (error) {
            writeFileSync(ideas, original);
            throw error;
        }
    }
    console.log(next.messages.join("\n"));
}
