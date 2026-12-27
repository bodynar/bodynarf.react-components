import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { courses, getPage, initialQuery, sizes, validatePage } from "../examples/src/registry/catalog.ts";

test("the summary uses the full scope before pagination", () => {
    assert.equal(new Set(courses.map((course) => course.id)).size, 16);
    for (const size of sizes) {
        const first = getPage({ ...initialQuery, size });
        assert.equal(first.rows.length, Math.min(16, size));
        assert.deepEqual(first.summary, { total: 16, counts: [9, 5, 2] });
        const draft = { ...initialQuery, size, status: "Draft", page: 2 };
        assert.deepEqual(getPage(draft).summary, first.summary);
        const result = getPage({ ...draft, scope: "Filtered" });
        assert.deepEqual(result.summary, { total: 5, counts: [0, 5, 0] });
        assert.equal(result.page, 1);
        assert.equal(result.rows.length, 5);
    }
});

test("search, format and sort precede the page slice", () => {
    const sort = { columnName: "title", ascending: true };
    assert.throws(() => getPage({ ...initialQuery, sort: { ...sort, columnName: "format" } }), /Unsupported sort/);
    for (const change of [{ size: 0 }, { size: NaN }, { page: 1.5 }, { page: 0 }])
        assert.throws(() => getPage({ ...initialQuery, ...change }), /Invalid course pagination/);
    const first = getPage({ ...initialQuery, sort });
    const second = getPage({ ...initialQuery, sort, page: 2 });
    assert.deepEqual(
        [...first.rows, ...second.rows],
        [...courses].sort((a, b) => a.title.localeCompare(b.title, "en"))
    );
    const page = getPage({ ...initialQuery, search: "  MIA ", format: "Workshop", sort });
    assert.deepEqual(
        page.rows.map((course) => course.id),
        ["c01", "c16"]
    );
    assert.equal(getPage({ ...initialQuery, search: "unknown" }).total, 0);
    assert.throws(() => getPage(initialQuery, [courses[0], courses[0]]), /duplicate/);
});

test("rejects incomplete or inconsistent pages before committing them", () => {
    const expected = getPage(initialQuery);
    const rows = expected.rows;
    for (const fields of [
        { total: 15 },
        { page: 2 },
        { rows: rows.slice(1) },
        { rows: rows.toReversed() },
        { rows: [rows[1], ...rows.slice(1)] },
        { rows: [{ ...rows[0], id: " " }, ...rows.slice(1)] },
        { summary: { total: 16, counts: [5, 9, 2] } }
    ])
        assert.throws(() => validatePage({ ...expected, ...fields }, expected));
    validatePage({ ...expected, summary: undefined }, expected);
});

test("the neutral fixture is generated from the release roles and scoped to the registry", () => {
    const generator = fileURLToPath(new URL("../scripts/theme-roles/generate.mjs", import.meta.url));
    const css = execFileSync(process.execPath, [generator], { encoding: "utf8", timeout: 10000 });
    const fixture = readFileSync(new URL("../examples/src/registry/neutral.css", import.meta.url), "utf8");
    const normalize = (text) => text.replaceAll("\r", "").replace(/^[ \t]+/gm, "");
    assert.equal(normalize(fixture), normalize(css.replaceAll("[data-bbr-theme=", ".course-registry[data-bbr-theme=")));
});
