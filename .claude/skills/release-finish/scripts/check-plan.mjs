// Read-only structural checks. Evidence, Git refs and OpenSpec semantics still need review.
import { readFileSync } from "node:fs";

const read = (file) => readFileSync(file, "utf8").replaceAll("\r", "");
const requireThat = (ok, message) => {
    if (!ok) throw new Error(message);
};

function section(plan, title) {
    const matches = plan.split(/^## /m).filter((part) => part.startsWith(title + "\n"));
    requireThat(matches.length === 1, "Ожидается один раздел «" + title + "»");
    return matches[0].split("\n").slice(1);
}

function entries(lines, ordered) {
    const items = new Map();
    for (const line of lines) {
        if (!/^\s*(?:[-*+]|\d+[.)])\s*\[/.test(line)) continue;
        const row = line.match(/^(-|\d+\.) \[([ x~])\] \[(IDEA-(\d{4}))(?: — [^\]]+)?\]\(([^)]+)\)(.*)$/);
        requireThat(row && (row[1] !== "-") === ordered, "Неверная строка плана: " + line);
        const [, , state, id, number, url, tail] = row;
        requireThat(!items.has(id), "Повтор " + id);
        const path = url.match(/^\.\.\/\.\.\/\.\.\/(openspec\/changes\/(?:archive\/\d{4}-\d\d-\d\d-)?(\d{4})-[a-z0-9-]+)\/proposal\.md$/);
        requireThat(path && path[2] === number, "Неверная ссылка " + id);
        items.set(id, { state, path: path[1], tail });
    }
    return items;
}

function dependencies(text, id) {
    if (!/_после|после\s+(?:IDEA-|\d+\.)/.test(text)) return [];
    const match = text.match(/_после ([^_]+)_\s*$/);
    requireThat(match && !text.slice(0, match.index).includes("_после"), "Проверь зависимости " + id);
    return match[1].split(",").map((part) => part.trim());
}

function checkTasks(path, done) {
    const tasks = new Map();
    for (const line of read(path + "/tasks.md").split("\n")) {
        if (!/^\s*(?:[-*+]|\d+[.)])\s*\[/.test(line)) continue;
        const row = line.match(/^\s*- \[([ xX])\] (\d+(?:\.\d+)*)\s+(.+)$/);
        requireThat(row, "Неверный формат задачи: " + line);
        const [, state, id, text] = row;
        requireThat(!tasks.has(id), "Повтор задачи " + id);
        const complete = state !== " ";
        for (const dep of dependencies(text, id)) {
            requireThat(tasks.has(dep), id + " требует более раннюю задачу " + dep);
            requireThat(!complete || tasks.get(dep), id + " закрыта до " + dep);
        }
        requireThat(!done || complete, path + " — открыта задача " + id);
        tasks.set(id, complete);
    }
    requireThat(tasks.size > 0, "Нет задач в " + path);
    if (done) requireThat(!read(path + "/design.md").includes("Требует подтверждения"), "Есть открытые решения в " + path);
}

function check() {
    const [mode, target, ...rest] = process.argv.slice(2);
    const valid = mode === "--idea" ? /^IDEA-\d{4}$/.test(target) : ["--plan", "--finish"].includes(mode) && !target;
    requireThat(valid && !rest.length, "Используй --plan, --idea IDEA-NNNN или --finish");
    const { version } = JSON.parse(read("package.json"));
    requireThat(/^\d+\.\d+\.\d+$/.test(version), "Неверная версия пакета");
    const lock = JSON.parse(read("package-lock.json"));
    const versions = [lock.version, lock.packages[""].version, JSON.parse(read("changelog.json")).versions[0].version];
    requireThat(versions.every((v) => v === version), "Расхождение версии " + version);
    const plan = read("docs/release/" + version + "/_PLAN.md");
    const header = plan.split(/^## /m)[0].split("\n");
    requireThat(header[0] === "# Release Plan — " + version && header.includes("- **Новая версия:** " + version), "Версия плана не совпадает");
    if (version === "2.0.0") {
        requireThat(header.includes("- **Ветка:** `v1.17`") && header.includes("- **Тег:** `v2.0.0`"), "Проверь ветку и тег 2.0.0");
    }
    const ideas = entries(section(plan, "Список идей"), false);
    const order = entries(section(plan, "Порядок реализации"), true);
    const active = [...order.values()].filter((item) => item.state !== "~").length;
    const counts = plan.split("\n").filter((line) => line.startsWith("- **Идей для реализации:**"));
    requireThat(ideas.size === order.size && counts.length === 1 && counts[0].endsWith(" " + active), "Проверь состав плана");
    requireThat(!target || order.get(target)?.state === " ", "Идея отсутствует, исключена или уже закрыта: " + target);

    // Requiring predecessors to occur earlier also rejects self-dependencies and cycles.
    const seen = new Set();
    for (const [id, item] of order) {
        const { state, path, tail } = item;
        requireThat(ideas.get(id)?.state === state && ideas.get(id).path === path, "Списки расходятся для " + id);
        if (state === "~") continue;
        for (const dep of dependencies(tail, id)) {
            requireThat(seen.has(dep), id + " требует более раннюю включённую идею " + dep);
            if (id === target || state === "x") requireThat(order.get(dep).state === "x", id + " ждёт " + dep);
        }
        seen.add(id);
        requireThat(mode !== "--finish" || state === "x", "Открыта идея " + id);
        requireThat(state === "x" || !path.includes("/archive/"), "Открытая идея в архиве " + id);
        read(path + "/proposal.md");
        checkTasks(path, state === "x");
    }

    const lines = section(plan, "До выпуска");
    const results = section(plan, "Результаты");
    for (const key of ["scope", "specs", "react18", "react19", "security", "performance", "package"]) {
        const rows = lines.filter((s) => /^- \[[ x]\] /.test(s) && s.slice(6).startsWith("**" + key + "** "));
        requireThat(rows.length === 1, "Проверь обязательный пункт " + key);
        if (mode === "--finish") {
            requireThat(rows[0].startsWith("- [x]"), "Открыт пункт " + key);
            const prefix = "- **" + key + "** ";
            requireThat(results.some((s) => s.startsWith(prefix) && s.slice(prefix.length).trim()), "Нет результата " + key);
        }
    }
    if (mode === "--finish") {
        for (const line of lines) {
            if (/^\s*(?:[-*+]|\d+[.)])\s*\[/.test(line)) requireThat(line.startsWith("- [x] "), "Проверь пункт " + line);
        }
    }
    console.log("Структура плана " + version + " проверена, включено идей: " + active);
}

try {
    check();
} catch (error) {
    console.error(error.message);
    process.exitCode = 1;
}
