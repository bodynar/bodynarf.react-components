import { readFileSync, writeFileSync } from "node:fs";

const ideas = "docs/ideas.md";
const dir = "openspec/changes/documentation-workbench";
let plan = readFileSync(ideas, "utf8");
let tasks = readFileSync(dir + "/tasks.md", "utf8");
const rows = [...plan.matchAll(/^\| \[(.)\] \| (DOC-\d+) \| (P\d) \| [^|]+\| (.+) \|/gm)];
const done = new Set(rows.filter((r) => r[1] === "x").map((r) => r[2]));
const ready = () =>
    rows
        .filter((r) => r[1] === " " && !done.has(r[2]) && (r[4].match(/DOC-\d+/g) ?? []).every((dep) => done.has(dep)))
        .sort((a, b) => a[3].localeCompare(b[3]));
const queue = () =>
    ready()
        .map((r) => r[2])
        .join(", ");
console.log("Ready:", queue());
for (const id of process.argv.slice(2)) {
    const row = ready().find((r) => r[2] === id);
    if (!row) throw Error("Blocked or already handled: " + id);
    plan = plan.replace(row[0], row[0].replace("[ ]", "[x]"));
    tasks = tasks.replace("- [ ] 1." + Number(id.slice(4)) + " " + id, "- [x] 1." + Number(id.slice(4)) + " " + id);
    done.add(id);
    console.log("After", id, "ready:", queue());
}
if (process.argv.length > 2) {
    writeFileSync(ideas, plan);
    writeFileSync(dir + "/tasks.md", tasks);
}
