import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { parse } from "postcss";
import { convert } from "../scripts/theme-roles/convert.mjs";
import { expect, it } from "vitest";

const loadJSON = (path: string) => JSON.parse(readFileSync(new URL("../" + path, import.meta.url), "utf8"));
const manifest = loadJSON("docs/ideas/edops/roles.json");
const dictionary = loadJSON("scripts/theme-roles/neutral.json");

it("pins the reviewed baseline and breakpoint independently of the converter", () => {
    expect(manifest).toMatchObject({
        base: "@bodynarf/react.components@2.0.0",
        baseCommit: "30a9f8d",
        status: "reviewed",
        breakpointSource: "EdOps UI · мобильная типографика",
        mobileMaxWidthPx: 680,
        colorPolicy: "preserve-source"
    });
    expect(manifest.roles).toHaveLength(45);
    let mobile = 0;
    for (const role of manifest.roles) {
        expect(dictionary[role.source].kind).toBe(role.kind);
        if (role.kind === "font") {
            expect(dictionary[role.mobileSource].kind).toBe("font");
            mobile++;
        }
    }
    expect(mobile).toBe(6);
});

const corrections = loadJSON("scripts/theme-roles/corrections.json");
const css = convert(manifest, dictionary);
function declarations(source: string) {
    const blocks: Record<string, string>[] = [];
    parse(source).walkRules((rule) => {
        const values: Record<string, string> = {};
        rule.walkDecls(({ prop, value }) => {
            expect(Object.hasOwn(values, prop), prop).toBe(false);
            values[prop] = value;
        });
        expect(Object.keys(values)).toEqual(Object.keys(values).sort());
        blocks.push(values);
    });
    return blocks;
}

it("resolves the full reviewed map in both modes and limits mobile replacements to fonts", () => {
    const blocks = declarations(css);
    expect(blocks.map((block) => Object.keys(block).length)).toEqual([45, 45, 6, 6]);
    for (const [index, mode] of ["light", "dark"].entries()) {
        for (const row of manifest.roles) {
            const token = dictionary[row.source];
            const expected = token.values?.[mode] ?? dictionary[token.references[mode]].values[mode];
            expect(blocks[index]?.[row.target]).toBe(expected);
            expect(blocks[index + 2]?.[row.target]).toBe(dictionary[row.mobileSource]?.values[mode]);
        }
    }
});

it("preserves source colors by default and only applies the explicit correction to its pair", () => {
    const minimal = structuredClone(manifest);
    delete minimal.colorPolicy;
    minimal.roles[0].suggested = "#abcdef";
    minimal.corrections = corrections;
    expect(convert(minimal, dictionary)).toBe(css);
    expect(css).toContain("--bbr-button-primary-bg: #2453a4");
    expect(convert(manifest, dictionary, corrections)).toBe(
        css.replace("--bbr-button-primary-bg: #2453a4", "--bbr-button-primary-bg: #193d79")
    );
    expect(css).toContain("--bbr-button-primary-bg: #a7ceff");
});

function failure(data: unknown, path: string, code = "INVALID_ROLE", map = manifest, overrides: unknown = []) {
    const run = () => convert(map, data, overrides);
    expect(run).toThrow(expect.objectContaining({ path, code }));
}

it.each([" ", "\t", "\u00a0", "\ufeff", " \n\t"])("rejects a whitespace-only alias %j", (alias) => {
    const data = structuredClone(dictionary);
    data["--btn-accent-bg"].alias = alias;
    failure(data, "/--btn-accent-bg/alias");
});

it("uses direct values or mode references independently of the shared alias", () => {
    const data = structuredClone(dictionary);
    data["--btn-accent-bg"].alias = "--fg-default";
    data["--fg-default"].alias = "";
    data["--input-bg"].alias = null;
    expect(convert(manifest, data)).toBe(css);
    data["--input-text-primary"].values.dark = "#F4F7FC";
    failure(data, "/--input-text-primary/values/dark", "VALUE_MISMATCH");
});

it("requires the reviewed mapping and trusted policy even when the dictionary provides more tokens", () => {
    const map = structuredClone(manifest);
    map.colorPolicy = "replace";
    failure(dictionary, "/colorPolicy", "INVALID_ROLE", map);
    delete map.colorPolicy;
    map.roles[1].target = map.roles[0].target;
    expect(() => convert(map, dictionary)).toThrow(
        expect.objectContaining({ code: "DUPLICATE_TARGET", path: "/roles/1/target", target: "--bbr-surface" })
    );
    map.roles[1].target = "--bbr-extra";
    failure(dictionary, "/roles/1/target", "INVALID_ROLE", map);
    map.roles[1] = manifest.roles[1];
    delete map.roles[39].mobileSource;
    failure(dictionary, "/roles/39/mobileSource", "INVALID_ROLE", map);
    map.roles.splice(39, 1);
    failure(dictionary, "/roles", "INVALID_ROLE", map);
});

it("requires complete typed values, references and mobile sources", () => {
    const data = structuredClone(dictionary);
    const token = data["--btn-accent-bg"];
    token.alias = "--fg-default";
    token.references.dark = "";
    failure(data, "/--btn-accent-bg/references/dark");
    token.references.dark = "--bad";
    failure(data, "/--btn-accent-bg/references/dark", "UNRESOLVED_REFERENCE");
    token.references.dark = "--btn-radius";
    failure(data, "/--btn-accent-bg/references/dark");
    delete token.references.dark;
    failure(data, "/--btn-accent-bg/values/dark");
    token.kind = "size";
    failure(data, "/--btn-accent-bg/kind");
    delete data["--btn-accent-bg"];
    failure(data, "/--btn-accent-bg");
    const missing = structuredClone(dictionary);
    delete missing["--mobile-font-body-s"];
    failure(missing, "/--mobile-font-body-s");
});

it("reports the closing edge and trims the path to the repeating cycle", () => {
    const data = structuredClone(dictionary);
    const name = "--btn-accent-bg";
    data[name].references.light = name;
    expect(() => convert(manifest, data)).toThrow(
        expect.objectContaining({ code: "REFERENCE_CYCLE", path: "/" + name + "/references/light", chain: [name, name] })
    );
    data[name].references.light = "--x";
    data["--x"] = { kind: "color", references: { light: "--y", dark: "--fg-default" } };
    data["--y"] = { kind: "color", references: { light: "--x", dark: "--fg-default" } };
    expect(() => convert(manifest, data)).toThrow(
        expect.objectContaining({ code: "REFERENCE_CYCLE", path: "/--y/references/light", chain: ["--x", "--y", "--x"] })
    );
});

it.each(["__proto__", "prototype", "constructor"])("rejects %s at the root and in nested records", (key) => {
    const unsafe = { [key]: { polluted: true } };
    failure({ ...dictionary, ...unsafe }, "/" + key);
    failure(dictionary, "/roles/0/meta/" + key, "INVALID_ROLE", { ...manifest, roles: [{ meta: unsafe }] });
    failure({ "--x": { values: { light: unsafe } } }, "/--x/values/light/" + key);
    failure(dictionary, "/0/" + key, "INVALID_ROLE", manifest, [unsafe]);
    expect(Object.hasOwn(Object.prototype, "polluted")).toBe(false);
    const inherited = Object.create(dictionary as object);
    failure(inherited, "/--bg-surface1");
});

it("keeps the first failure stable by phase, UTF-16 key and array index", () => {
    const data = structuredClone(dictionary);
    data["--Z"] = { kind: "color", values: { dark: "bad", light: "bad" } };
    data["--a"] = { kind: "color", values: { dark: "bad", light: "bad" } };
    data["--btn-accent-bg"].references.dark = "--unknown";
    delete data["--type-cell"];
    for (const input of [data, Object.fromEntries(Object.entries(data as object).reverse())]) {
        failure(input, "/--type-cell");
        input["--type-cell"] = dictionary["--type-cell"];
        failure(input, "/--btn-accent-bg/references/dark", "UNRESOLVED_REFERENCE");
        input["--btn-accent-bg"] = dictionary["--btn-accent-bg"];
        failure(input, "/--Z/values/dark", "INVALID_VALUE");
    }
    const map = structuredClone(manifest);
    map.roles[10].source = "--extra";
    map.roles[2].source = "--extra";
    failure(dictionary, "/roles/2/source", "INVALID_ROLE", map);
    failure({ ...dictionary, "bad/~": {} }, "/bad~1~0");
});

it.each([
    ["--fg-default", "#ABCdef08", ["#aaa", "#1234567", " #abcdef", "#abcdef\n", "#ffffff; } body {", "url(x)"]],
    ["--btn-height-m", "00.5rem", ["-1px", "10%", "1.px", ".5rem", "1em", "1px "]],
    ["--btn-radius", "0px", ["-1px", "0", "2REM"]],
    ["--input-duration", "015ms", ["0.5ms", "1s", "-1ms"]],
    [
        "--type-action",
        "800 00.5px/0px sans-serif",
        ["900 2px/2px sans-serif", "600 0px /1px sans-serif", "400 2px/2rem sans-serif", "400 2px/2px  sans-serif", "600 1px/1px serif"]
    ],
    ["--type-cell", "400 0px/001.25px sans-serif", ["400 1px/.5px sans-serif", "400 .5px/1px sans-serif"]]
] as const)("checks the full %s literal", (name, valid, invalid) => {
    const data = structuredClone(dictionary);
    data[name].values.light = valid;
    if (name === "--fg-default") data["--input-text-primary"].values.light = valid;
    const target = manifest.roles.find((row: { source: string }) => row.source === name).target;
    expect(declarations(convert(manifest, data))[0]?.[target]).toBe(valid);
    for (const value of invalid) {
        data[name].values.light = value;
        failure(data, "/" + name + "/values/light", "INVALID_VALUE");
    }
});

it("rejects invalid corrections before returning any CSS", () => {
    failure(dictionary, "/0/value", "INVALID_VALUE", manifest, [{ ...corrections[0], value: "10px" }]);
    failure(dictionary, "/0/target", "INVALID_ROLE", manifest, [{ ...corrections[0], target: "--bbr-secret" }]);
    failure(dictionary, "/0/mode", "INVALID_ROLE", manifest, [{ ...corrections[0], mode: "unknown" }]);
    failure(dictionary, "/1/target", "DUPLICATE_TARGET", manifest, [...corrections, ...corrections]);
    expect(convert(manifest, Object.fromEntries(Object.entries(dictionary as object).reverse()))).toBe(css);
});

it("emits only the two local selectors and one inclusive mobile rule", () => {
    const root = parse(css);
    expect(root.nodes.map((n) => n.type)).toEqual(["rule", "rule", "atrule"]);
    const selectors: string[] = [];
    root.walkRules((rule) => {
        selectors.push(rule.selector);
    });
    const pair = ['[data-bbr-theme="light"]', '[data-bbr-theme="dark"]'];
    expect(selectors).toEqual([...pair, ...pair]);
    const blocks = declarations(css);
    root.walkAtRules((rule) => {
        expect(rule.name).toBe("media");
        expect(rule.params).toBe("(max-width: 680px)");
        const max = Number(rule.params.match(/[0-9]+/)?.[0]);
        for (const width of [680, 680.5, 681]) {
            for (const index of [0, 1]) {
                const effective = { ...blocks[index], ...(width <= max ? blocks[index + 2] : {}) };
                expect(effective["--bbr-type-action"]).toBe(width === 680 ? "600 14px/20px sans-serif" : "600 16px/24px sans-serif");
                expect(effective["--bbr-surface"]).toBe(blocks[index]?.["--bbr-surface"]);
            }
        }
    });
});

it("never writes partial output when the CLI receives the wrong fixture", () => {
    const result = spawnSync(process.execPath, ["scripts/theme-roles/generate.mjs", "scripts/theme-roles/corrections.json"], {
        encoding: "utf8",
        cwd: new URL("../", import.meta.url),
        timeout: 10000
    });
    expect(result.error).toBeUndefined();
    expect(result.status).toBe(1);
    expect(result.stdout).toBe("");
    expect(result.stderr).toContain("INVALID_ROLE");
});

it("reports literal errors by key even if resolution visits a later dependency first", () => {
    const data = structuredClone(dictionary);
    data["--A"] = { kind: "color", references: { light: "--Z", dark: "--Z" }, values: { light: "bad" } };
    data["--Z"] = { kind: "color", values: { light: "bad", dark: "#ffffff" } };
    failure(data, "/--A/values/light", "INVALID_VALUE");
});

it("sorts role names before comparing errors in different modes", () => {
    const data = structuredClone(dictionary);
    data["--Z"] = { kind: "color", values: { light: "invalid", dark: "#123456" } };
    data["--A"] = { kind: "color", values: { light: "#abcdef", dark: "invalid" } };
    failure(data, "/--A/values/dark", "INVALID_VALUE");
});
