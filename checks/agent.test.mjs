import { test } from "node:test";
import assert from "node:assert/strict";
import { validateProps } from "../scripts/validate-props.mjs";
import { readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL("../" + path, import.meta.url), "utf8");
const { version } = JSON.parse(read("node_modules/@bodynarf/react.components/package.json"));
test("checks components and combinations, returning paths and unverified constraints", () => {
    const check = (props, name = "Button") => validateProps(version, name, props);
    for (const value of [
        { caption: "Run", disabled: false },
        { icon: { name: "heart" } },
        { caption: "Go", icon: { name: "plus" } }
    ]) {
        assert.ok(check(value).valid);
    }
    for (const [values, path] of [
        [{}, "caption"],
        [{ caption: " " }, "caption"],
        [{ icon: {} }, "icon.name"],
        [{ caption: "Hi", weird: false }, "weird"],
        [{ caption: "OK", style: "bad" }, "style"]
    ]) {
        assert.ok(check(values).errors.some((e) => e.path === "props." + path && e.reason?.trim()));
    }
    assert.ok(check({ caption: "OK", onClick: () => {} }).unchecked.length);
    assert.ok(check({}, "Dropdown").errors.some((e) => e.path === "props.items"));
    assert.ok(!check({ content: "Hi", icon: { name: "plus" } }, "Tag").valid);
    assert.ok(check({ content: "Hi" }, "Tag").valid);
    assert.ok(!check({}, "Unknown").valid);
    assert.ok(!validateProps("old", "Button", { caption: "OK" }).valid);
});
test("both indexes expose every standalone page and exact import", () => {
    const root = "public/ai/" + version + "/";
    const { entries } = JSON.parse(read(root + "catalog.json"));
    const index = read("public/llms.txt");
    const full = read("public/llms-full.txt");
    for (const e of entries) {
        const path = (e.kind === "hook" ? "hooks" : "components") + "/" + e.id + ".md";
        const text = read(root + path);
        assert.ok(
            index.includes(path) &&
                text.includes(version) &&
                text.includes(e.importStatement) &&
                full.includes(e.importStatement),
            path
        );
    }
});
test("preserves literals in every union branch", () => {
    const file = { placeholder: "File", alignment: "right" };
    assert.ok(validateProps(version, "File", file).valid);
    assert.ok(validateProps(version, "File", { ...file, boxed: false }).valid);
    assert.ok(!validateProps(version, "File", { ...file, boxed: true }).valid);
    const stepper = { steps: [], currentStep: "1", variant: "panel" };
    assert.ok(validateProps(version, "Stepper", stepper).valid);
    assert.ok(!validateProps(version, "Stepper", { ...stepper, vertical: true }).valid);
});
