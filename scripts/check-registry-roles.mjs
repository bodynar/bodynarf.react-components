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
const mobileRows = Array.from(review.matchAll(/^\| [^|]+ \| `(--bbr-type-[a-z-]+)` \| `(--mobile-font-[a-z-]+)` \|/gm));
const mobile = new Map(mobileRows.map(([, target, source]) => [target, source]));
assert.equal(mobile.size, 6);
assert.equal(mobileRows.length, mobile.size);
for (const [, source, target, kind] of active) {
    const role = byName.get(target);
    assert.equal(role?.source, source, target);
    assert.equal(role.kind, kind, target);
    if (kind === "font") {
        assert.ok(mobile.has(target), target);
        assert.equal(role.mobileSource, mobile.get(target), target);
    } else assert.equal(role.mobileSource, undefined, target);
}
assert.equal(roles.filter((role) => role.mobileSource).length, 6);
assert.equal(mobileMaxWidthPx, 680);
assert.ok(review.includes(mobileMaxWidthPx + " px"));
console.log("Registry roles match the reviewed mapping.");
