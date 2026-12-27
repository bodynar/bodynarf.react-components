import { test, expect } from "vitest";
import { entries, version } from "./metadata";
import { encode, restore, scenario } from "./sharing";

test("configuration links disclose only approved values and reject malformed input", () => {
    const entry = entries.find((e) => e.name === "Button");
    if (!entry) throw Error("Button missing");
    const values = { ...scenario(entry.name, "confirm"), rounded: false, caption: "private name", password: "secret" };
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
