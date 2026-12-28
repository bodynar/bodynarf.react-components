import { configs, isFrameData, validNumber, numericLimits } from "./configs";
import { test, expect } from "vitest";
import { entries, version } from "./metadata";
import { encode, restore, scenario } from "./sharing";

test("configuration links disclose only approved values and reject malformed input", () => {
    const entry = entries.find((e) => e.name === "Button");
    if (!entry) throw Error("Button missing");
    const values = {
        ...scenario(entry.name, "confirm"),
        rounded: false,
        caption: "private name",
        password: "secret"
    };
    const { href, omitted } = encode(entry, version, "confirm", values);
    expect(href).not.toContain("private");
    expect(href).not.toContain("secret");
    expect(omitted).toEqual(["caption", "password"]);
    const query = href.split("?")[1];
    expect(restore(entry, version, query).values).toMatchObject({
        caption: "Confirm",
        rounded: false,
        style: "success"
    });
    for (const props of [
        "null",
        "{",
        "[]",
        '{"rounded":"yes"}',
        '{"onClick":"alert(1)"}',
        '{"style":"unknown"}',
        '{"__proto__":{}}'
    ]) {
        const params = new URLSearchParams(query);
        params.set("props", props);
        expect(restore(entry, version, params.toString()).applied).toBe(false);
    }
    expect(restore(entry, "old", query).applied).toBe(false);
});
test("a removed preset field stays absent on reload", () => {
    const entry = entries.find((e) => e.name === "Button");
    if (!entry) throw Error("Button missing");
    const values = scenario("Button", "confirm");
    delete values.rounded;
    const { href } = encode(entry, version, "confirm", values);
    expect(restore(entry, version, href.split("?")[1]).values).toEqual(values);
});
test("rejects prototype keys and overlong URLs", () => {
    expect(() => scenario("Button", "constructor")).toThrow();
    expect(() => scenario("toString", "default")).toThrow();
    const entry = entries.find((e) => e.name === "Button")!;
    expect(() => encode(entry, "v".repeat(4096), "default", {})).toThrow();
    const fallback = restore(entry, version, "");
    fallback.values.caption = "Other";
    expect(restore(entry, version, "").values.caption).toBe("Save");
});
test("allows only valid frame settings, including defaults for every isolated preview", () => {
    for (const [name, config] of Object.entries(configs)) {
        expect(isFrameData({ name, values: config.initial }), name).toBe(Boolean(config.isolated));
        expect(new Set(config.fields).size, name).toBe(config.fields.length);
        for (const key of Object.keys(config.initial)) expect(config.fields, name).toContain(key);
    }
    for (const values of [
        null,
        {},
        [],
        { title: 12, children: "Summary" },
        { title: "OK", children: "Unknown" },
        { title: "OK", children: "Summary", showCloseButton: "false" }
    ])
        expect(isFrameData({ name: "ModalWrapper", values })).toBe(false);
    expect(isFrameData({ name: "__proto__", values: {} })).toBe(false);
});
test("numeric controls and frame settings use the same bounds as links", () => {
    for (const [name, config] of Object.entries(configs)) {
        for (const [key, value] of Object.entries(config.initial)) {
            if (typeof value !== "number") continue;
            const [min, max] = numericLimits(key);
            for (const ok of [min, max, value]) expect(validNumber(key, ok), name + "." + key).toBe(true);
            for (const bad of [NaN, Infinity, min - 1, max + 1, min + 0.5, "1"])
                expect(validNumber(key, bad), name + "." + key).toBe(false);
        }
    }
    expect(isFrameData({ name: "TableOfContents", values: { scrollOffset: 1e6 } })).toBe(false);
});
test("rejects inherited and oversized frame inputs", () => {
    const data = { name: "ModalWrapper", values: { title: "Example", children: "Summary" } };
    expect(isFrameData(Object.create(data))).toBe(false);
    for (const key of ["constructor", "__proto__", "unknown"])
        expect(isFrameData({ ...data, values: { ...data.values, [key]: true } })).toBe(false);
    expect(isFrameData({ ...data, values: { ...data.values, title: "x".repeat(32769) } })).toBe(false);
});
