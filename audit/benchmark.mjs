// Run with Node 24 after npm run build. Optionally pass a previous local dist as the first argument.
import { registerHooks } from "node:module";
import { existsSync } from "node:fs";
import { resolve, sep } from "node:path";
import { pathToFileURL } from "node:url";
import { strict as assert } from "node:assert";
import { performance } from "node:perf_hooks";

process.env.NODE_ENV = "production";
const dist = new URL("../dist/", import.meta.url);
const { createElement: h, version } = await import("react");
const { renderToStaticMarkup } = await import("react-dom/server");

const previous = process.argv[2] ? pathToFileURL(resolve(process.argv[2]) + sep) : undefined;
const local = (url) => url?.startsWith(dist.href) || (previous && url?.startsWith(previous.href));

registerHooks({
    resolve(specifier, context, next) {
        if (local(context.parentURL) && specifier.startsWith(".")) {
            const url = new URL(specifier, context.parentURL);
            for (const suffix of [".js", "/index.js"]) {
                if (existsSync(new URL(url.href + suffix))) return { shortCircuit: true, url: url.href + suffix };
            }
        }
        return next(specifier, context);
    },
    load(url, context, next) {
        if (local(url) && url.endsWith(".scss")) return { shortCircuit: true, format: "module", source: "" };
        return next(url, context);
    }
});

const Row = ({ selectionCell, id, selected }) => h("tr", { className: selected ? "is-selected" : "" }, selectionCell, h("td", null, id));
const noop = () => {};
const median = (values) => values.sort((a, b) => a - b)[Math.floor(values.length / 2)];
const results = [];
for (const key of ["table", "multiselect", "stepper"]) {
    const path = key === "multiselect" ? "multiselect/components/field" : key + "/component";
    const modulePath = "components/" + path + "/index.js";
    const current = (await import(new URL(modulePath, dist))).default;
    const baseline = previous ? (await import(new URL(modulePath, previous))).default : undefined;
    for (const count of [100, 1000, 10000]) {
        const ids = Array.from({ length: count }, (_, i) => "id-" + String(i).padStart(5, "0"));
        const items = ids.map((id) => ({ id, value: id, displayValue: id, title: id, selected: false }));
        const children = ids.map((id) => h(Row, { id, key: id }));
        for (const percent of key === "stepper" ? [null] : [50, 100]) {
            const selected = percent === 50 ? ids.filter((_, i) => i % 2 === 0) : ids;
            const props = {
                table: { selectable: true, selectedRows: selected, headings: [{ name: "id", caption: "ID", sortable: false }], children },
                multiselect: { id: "field", items, value: selected, onChange: noop, resultDisplayConfig: { position: "label" } },
                stepper: { steps: items, currentStep: ids[count / 2] }
            }[key];
            const render = (component) => renderToStaticMarkup(h(component, props));
            const html = render(current);
            if (baseline) assert.ok(html === render(baseline), "Rendered HTML differs");
            const timings = [[], []];
            for (let i = 0; i < 5; i++) {
                for (const j of !baseline ? [1] : i % 2 ? [1, 0] : [0, 1]) {
                    const t = performance.now();
                    const out = render(j ? current : baseline);
                    timings[j].push(performance.now() - t);
                    assert.ok(out === html);
                }
            }
            const [before, after] = timings.map(median);
            results.push({
                key,
                count,
                percent,
                bytes: Buffer.byteLength(html),
                originalMs: baseline ? +before.toFixed(2) : undefined,
                currentMs: +after.toFixed(2)
            });
        }
    }
}
console.log(JSON.stringify({ node: process.version, react: version, mode: process.env.NODE_ENV, results }, null, 2));
