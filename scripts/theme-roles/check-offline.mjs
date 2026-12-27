import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const image = "node@sha256:83d923b3c7447fd998cbada9d918d67f64efc7375a104f4ce681f0e8cd496400";
const root = new URL("../../", import.meta.url);
const files = [
    "scripts/theme-roles/guard.mjs",
    "scripts/theme-roles/generate.mjs",
    "scripts/theme-roles/convert.mjs",
    "scripts/theme-roles/neutral.json",
    "docs/ideas/edops/roles.json"
];

function run(probe) {
    const args = [
        "run",
        "--rm",
        "--pull=never",
        "--network",
        "none",
        "--read-only",
        "--user",
        "node",
        "--cap-drop=ALL",
        "--security-opt=no-new-privileges",
        ...files.flatMap((path) => ["--mount", "type=bind,src=" + fileURLToPath(new URL(path, root)) + ",dst=/app/" + path + ",readonly"]),
        image,
        "node",
        "/app/scripts/theme-roles/guard.mjs"
    ];
    if (probe) args.push(probe);
    const result = spawnSync("docker", args, { timeout: 60000 });
    if (result.error) throw result.error;
    const diagnostics = result.stderr.toString().trim();
    assert.equal(result.status, probe ? 1 : 0, diagnostics);
    const counts = diagnostics.split(/\r?\n/).findLast((line) => line.startsWith('{"network":'));
    assert.ok(counts, "Missing guard diagnostics: " + diagnostics);
    assert.deepEqual(JSON.parse(counts), {
        network: Number(probe === "network"),
        imports: Number(probe === "imports" || probe === "parent")
    });
    if (probe) assert.equal(result.stdout.length, 0);
    return result.stdout;
}

run("network");
run("imports");
run("parent");
const first = run();
assert.ok(first.length);
assert.deepEqual(first, run());
console.log("Three controls blocked. Two identical offline results, zero attempts, " + first.length + " bytes.");
