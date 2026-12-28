// @vitest-environment node
import { expect, test } from "vitest";
import { version } from "@app/sharedComponents/docPage/metadata";
import { validateEntry } from "../../shared/validate";
import { decodeCatalog } from "./resources";

const catalogs = import.meta.glob("../../../public/ai/*/catalog.json", { eager: true, import: "default" });
const source = catalogs["../../../public/ai/" + version + "/catalog.json"];
if (!source) throw Error("Run npm test to generate the catalog");
const entries = decodeCatalog(JSON.stringify(source));

test("rejects catalogs without components or from a different version", () => {
    for (const invalid of [[], entries.filter((entry) => entry.kind === "hook")]) {
        expect(() => decodeCatalog(JSON.stringify({ version, schema: 1, entries: invalid }))).toThrow();
    }
    expect(() => decodeCatalog(JSON.stringify({ version: "0.0.0", schema: 1, entries }))).toThrow();
});

test("validates the selected value type for each selection mode", () => {
    const check = (mode: string, value: unknown) =>
        validateEntry(entries, "ToggleButtonGroup", { items: [], mode, value });
    expect(check("single", "x").valid).toBe(true);
    expect(check("multiple", ["x"]).valid).toBe(true);
    for (const result of [check("single", ["x"]), check("multiple", "x"), check("multiple", [1])]) {
        expect(result.valid).toBe(false);
        expect(result.errors.map((issue) => issue.path)).toEqual(["props.value"]);
    }
});

test("checks Button text once and reports a missing alternative", () => {
    expect(validateEntry(entries, "Button", { caption: "Save" }).unchecked).toEqual([]);
    expect(validateEntry(entries, "Button", {}).valid).toBe(false);
});
test("rejects malformed entries before rendering", () => {
    const component = entries.find((e) => e.kind === "component");
    for (const bad of [
        { kind: "invalid" },
        { id: "../file" },
        { properties: [{}] },
        { path: "/controls/name?foo" }
    ])
        expect(() =>
            decodeCatalog(JSON.stringify({ version, schema: 1, entries: [{ ...component, ...bad }] }))
        ).toThrow();
});
test("handles empty variants and fields common to all alternatives", () => {
    const props = [
        {
            name: "mode",
            required: true,
            type: "string",
            conditions: [],
            variants: [] as { type: string; required: boolean }[]
        }
    ];
    const run = () =>
        validateEntry(
            [
                {
                    id: "item",
                    name: "Item",
                    kind: "component",
                    exportName: "Item",
                    properties: [...props, { name: "common", type: "string", required: false, conditions: [] }]
                }
            ],
            "Item",
            { mode: "a", common: "x" }
        );
    expect(run().valid).toBe(true);
    props[0].variants.push({ type: "string", required: true });
    expect(run().valid).toBe(true);
    expect(validateEntry(entries, "Button", Object.create({ caption: "test" })).valid).toBe(false);
    expect(validateEntry(entries, "Button", { icon: "star" }).errors[0].path).toBe("props.icon");
});
