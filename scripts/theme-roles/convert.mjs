import { readFileSync } from "node:fs";

const reviewed = JSON.parse(readFileSync(new URL("../../docs/ideas/edops/roles.json", import.meta.url), "utf8"));
const targets = new Map(reviewed.roles.map((role) => [role.target, role]));
const modes = ["light", "dark"];
const number = "[0-9]+(?:\\.[0-9]+)?";
const length = new RegExp("^" + number + "(px|rem)$");
const formats = new Map([
    ["color", /^#[a-fA-F0-9]{6}(?:[a-fA-F0-9]{2})?$/],
    ["motion", /^[0-9]+ms$/],
    ["size", length],
    ["radius", length],
    ["font", new RegExp("^(400|600|700|800) " + number + "px/" + number + "px sans-serif$")]
]);

function fail(path, reason, code = "INVALID_ROLE", details = {}) {
    throw Object.assign(new Error(code + " " + path + ": " + reason), { code, path, ...details });
}

const child = (path, key) => path + "/" + key.replaceAll("~", "~0").replaceAll("/", "~1");
const own = (item, key) => (Object.hasOwn(item, key) ? item[key] : undefined);
const record = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
const validName = (name) => typeof name === "string" && /^--[a-zA-Z0-9_-]+$/.test(name);

function checkKeys(input) {
    // Only traverse JSON data. Inspect all metadata before looking up any role.
    const pending = [[input, ""]];
    while (pending.length) {
        const [item, path] = pending.pop();
        if (!item || typeof item !== "object") continue;
        const keys = Object.keys(item);
        if (!Array.isArray(item)) keys.sort();
        for (const key of keys) {
            if (["__proto__", "constructor", "prototype"].includes(key)) fail(child(path, key), "Forbidden key");
        }
        for (const key of keys.reverse()) pending.push([item[key], child(path, key)]);
    }
}

function checkManifest(input) {
    if (!record(input)) fail("", "Expected a manifest");
    const rows = own(input, "roles");
    if (Object.hasOwn(input, "colorPolicy") && input.colorPolicy !== "preserve-source") fail("/colorPolicy", "Expected preserve-source");
    if (own(input, "mobileMaxWidthPx") !== reviewed.mobileMaxWidthPx) fail("/mobileMaxWidthPx", "Expected the reviewed breakpoint");
    if (!Array.isArray(rows)) fail("/roles", "Expected a list");
    const seen = new Set();
    for (const [index, row] of rows.entries()) {
        const path = "/roles/" + index;
        if (!record(row)) fail(path, "Expected a mapping");
        const target = own(row, "target");
        const expected = targets.get(target);
        if (!expected) fail(path + "/target", "Unknown target");
        if (seen.has(target)) fail(path + "/target", target, "DUPLICATE_TARGET", { target });
        seen.add(target);
        for (const key of ["kind", "mobileSource", "source"]) {
            if (own(row, key) !== expected[key]) fail(child(path, key), "Unexpected mapping for " + target);
        }
    }
    for (const target of [...targets.keys()].sort()) if (!seen.has(target)) fail("/roles", "Missing " + target);
}

function checkDictionary(input) {
    if (!record(input)) fail("", "Expected a role dictionary");
    const expected = new Map();
    for (const row of targets.values()) {
        expected.set(row.source, row.kind);
        if (row.mobileSource) expected.set(row.mobileSource, row.kind);
    }
    const roles = new Map();
    for (const name of [...new Set([...Object.keys(input), ...expected.keys()])].sort()) {
        const path = child("", name);
        const row = own(input, name);
        if (!validName(name) || !record(row)) fail(path, "Missing or invalid role");
        const alias = own(row, "alias");
        if (alias !== undefined && alias !== null && alias !== "" && (typeof alias !== "string" || !alias.trim()))
            fail(path + "/alias", "Expected an alias name or an empty alias");
        const kind = own(row, "kind");
        if (!formats.has(kind) || (expected.has(name) && expected.get(name) !== kind)) fail(path + "/kind", "Unexpected role type");
        const references = own(row, "references");
        const values = own(row, "values");
        for (const key of ["references", "values"]) {
            const field = own(row, key);
            if (field === undefined) continue;
            if (!record(field)) fail(child(path, key), "Expected a mode dictionary");
            for (const mode of Object.keys(field).sort()) {
                const value = field[mode];
                if (!modes.includes(mode) || (key === "references" ? !validName(value) : typeof value !== "string")) {
                    fail(child(child(path, key), mode), "Invalid mode or field type");
                }
            }
        }
        for (const mode of ["dark", "light"]) {
            if (!Object.hasOwn(references ?? {}, mode) && !Object.hasOwn(values ?? {}, mode))
                fail(path + "/values/" + mode, "Expected a value or reference");
        }
        roles.set(name, { kind, references, values });
    }
    return roles;
}

function checkCorrections(corrections) {
    if (!Array.isArray(corrections)) fail("", "Expected a list of test corrections");
    const pairs = new Map();
    for (const [index, row] of corrections.entries()) {
        const path = "/" + index;
        if (!record(row)) fail(path, "Expected a correction");
        const mode = own(row, "mode");
        const target = own(row, "target");
        if (!modes.includes(mode)) fail(path + "/mode", "Unknown mode");
        if (!targets.has(target)) fail(path + "/target", "Unknown target");
        const key = mode + target;
        if (pairs.has(key)) fail(path + "/target", target, "DUPLICATE_TARGET", { target });
        if (typeof own(row, "value") !== "string") fail(path + "/value", "Expected a string");
        pairs.set(key, { path: path + "/value", kind: targets.get(target).kind, value: row.value });
    }
    return pairs;
}

// Validate the graph before inspecting literals. Iteration also supports long reference chains.
function orderFor(roles, mode) {
    const ordered = new Set();
    for (const start of roles.keys()) {
        const chain = new Set();
        let name = start;
        while (!ordered.has(name)) {
            chain.add(name);
            const { kind, references } = roles.get(name);
            const next = own(references ?? {}, mode);
            if (next === undefined) break;
            const path = "/" + name + "/references/" + mode;
            if (!roles.has(next)) fail(path, "Missing " + next, "UNRESOLVED_REFERENCE");
            if (roles.get(next).kind !== kind) fail(path, "Incompatible type for " + next);
            if (chain.has(next)) {
                const names = [...chain];
                const cycle = [...names.slice(names.indexOf(next)), next];
                fail(path, cycle.join(" -> "), "REFERENCE_CYCLE", { chain: cycle });
            }
            name = next;
        }
        for (const item of [...chain].reverse()) ordered.add(item);
    }
    return ordered;
}

function checkValue(kind, value, path) {
    if (!formats.get(kind).test(value)) fail(path, "Invalid " + kind + " value", "INVALID_VALUE");
}

function resolveValues(roles, mode, order) {
    const result = new Map();
    for (const name of order) {
        const { references, values } = roles.get(name);
        const ref = own(references ?? {}, mode);
        result.set(name, ref === undefined ? own(values, mode) : result.get(ref));
    }
    return result;
}

// Resolution order depends on the edges. Diagnostic order must not.
function validateValues(roles, resolved) {
    for (const [name, { kind, values, references }] of roles) {
        for (const mode of ["dark", "light"]) {
            const value = own(values ?? {}, mode);
            if (value === undefined) continue;
            const path = "/" + name + "/values/" + mode;
            checkValue(kind, value, path);
            if (resolved.get(mode).get(name) !== value) fail(path, "Does not match " + own(references, mode), "VALUE_MISMATCH");
        }
    }
}

export function convert(manifest, dictionary, testCorrections = []) {
    for (const input of [manifest, dictionary, testCorrections]) checkKeys(input);
    checkManifest(manifest);
    const roles = checkDictionary(dictionary);
    const corrections = checkCorrections(testCorrections);
    const orders = modes.map((mode) => orderFor(roles, mode));
    const values = new Map(modes.map((mode, index) => [mode, resolveValues(roles, mode, orders[index])]));
    validateValues(roles, values);
    for (const { kind, value, path } of corrections.values()) checkValue(kind, value, path);
    function blocks(mobile) {
        return modes
            .map((mode) => {
                const lines = [];
                for (const target of [...targets.keys()].sort()) {
                    const row = targets.get(target);
                    const name = mobile ? row.mobileSource : row.source;
                    if (!name) continue;
                    const value = corrections.get(mode + target)?.value ?? values.get(mode).get(name);
                    lines.push("    " + target + ": " + value + ";");
                }
                return '[data-bbr-theme="' + mode + '"] {\n' + lines.join("\n") + "\n}";
            })
            .join("\n");
    }
    return blocks(false) + "\n@media (max-width: " + reviewed.mobileMaxWidthPx + "px) {\n" + blocks(true) + "\n}\n";
}
