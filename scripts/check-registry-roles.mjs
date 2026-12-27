import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (file) => readFileSync(new URL("../docs/ideas/edops/" + file, import.meta.url), "utf8");
const { roles, mobileMaxWidthPx } = JSON.parse(read("roles.json"));
const review = read("role-review.md");
const rows = Array.from(
    review.matchAll(/^\| `(--[^\x60]+)` \| `(--bbr-[^\x60]+)` \| (\w+) \| .+ \| (Есть|Пилот|Приложение|Позже) \|\r?$/gm)
);
const active = rows.filter(([, , , , state]) => state === "Есть" || state === "Пилот");
assert.equal(rows.length, 51, "Expected one decision for each original mapping");
assert.equal(active.length, 45);
assert.equal(active.filter((row) => row[4] === "Пилот").length, 43);
const byName = new Map(roles.map((role) => [role.target, role]));
assert.equal(byName.size, roles.length);
assert.equal(roles.length, active.length);
assert.equal(new Set(active.map((row) => row[2])).size, active.length);
const mobile = new Map();
const mobileCount = 6;
for (const [index, line] of review.split("\n").entries()) {
    if (!line.trimStart().startsWith("|") || !line.includes("--mobile-font-")) continue;
    const target = line.match(/\x60(--bbr-type-[a-z-]+)\x60/);
    const source = line.match(/\x60(--mobile-font-[a-z-]+)\x60/);
    assert.ok(target && source, "Invalid mobile mapping at line " + (index + 1));
    assert.ok(!mobile.has(target[1]), "Duplicate mobile target at line " + (index + 1));
    mobile.set(target[1], { source: source[1], line: index + 1 });
}
assert.equal(mobile.size, mobileCount, "Unexpected number of mobile mappings");
for (const [, source, target, kind] of active) {
    const role = byName.get(target);
    assert.equal(role?.source, source, target);
    assert.equal(role.kind, kind, target);
    if (kind === "font") {
        const mapping = mobile.get(target);
        assert.ok(mapping, "Missing mobile mapping for " + target);
        assert.equal(role.mobileSource, mapping.source, target + " at line " + mapping.line + " expects " + mapping.source);
    } else {
        assert.equal(role.mobileSource, undefined, target);
    }
}
assert.equal(roles.filter((role) => role.mobileSource).length, mobileCount);
assert.equal(mobileMaxWidthPx, 680);
assert.ok(review.includes(mobileMaxWidthPx + " px"));
console.log("Registry roles match the reviewed mapping.");
