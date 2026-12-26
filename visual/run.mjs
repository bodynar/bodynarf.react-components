import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { chromium } from "@playwright/test";

const json = (file) => JSON.parse(readFileSync(file, "utf8"));
const profile = json("baseline.json");
const mode = process.argv[2] ?? "check";
assert.ok(["check", "update"].includes(mode), "Choose check or update");
const sha256 = createHash("sha256").update(readFileSync("/input.tgz")).digest("hex");
if (mode === "update") assert.equal(sha256, profile.archiveSHA256, "Only the reviewed 2.0.0 archive can update baselines");

const destination = "node_modules/@bodynarf/react.components";
mkdirSync(destination, { recursive: true });
execFileSync("tar", ["-xzf", "/input.tgz", "--strip-components=1", "-C", destination]);
const manifest = json(destination + "/package.json");
assert.equal(manifest.name, profile.package);
if (mode === "update") assert.equal(manifest.version, profile.version);
const version = (pkg) => json("node_modules/" + pkg + "/package.json").version;
const browser = await chromium.launch();
const environment = {
    chromium: browser.version(),
    playwright: version("@playwright/test"),
    react: version("react"),
    reactDom: version("react-dom"),
    bulma: [version("bulma"), version("bulma-modern")],
    icons: version("bootstrap-icons"),
    font: version("@fontsource/inter"),
    platform: process.platform,
    arch: process.arch,
    os: readFileSync("/etc/os-release", "utf8").match(/^PRETTY_NAME=(.+)$/m)[1],
    node: process.version
};
await browser.close();
writeFileSync("artifacts/environment.json", JSON.stringify({ environment, sha256, version: manifest.version, profile }, null, 4));
console.log(environment, manifest.version, sha256);
for (const key of ["playwright", "react", "reactDom", "bulma", "icons"]) assert.deepEqual(environment[key], profile[key], key);
const reference = "snapshots/environment.json";
if (mode === "check") assert.deepEqual(environment, json(reference), "Rendering environment differs from the baseline");

const run = (...args) => execFileSync(process.execPath, args, { stdio: "inherit" });
run("node_modules/vite/bin/vite.js", "build");
run("node_modules/@playwright/test/cli.js", "test", "--max-failures=1", "--update-snapshots=" + (mode === "update" ? "all" : "none"));
if (mode === "update") writeFileSync(reference, JSON.stringify(environment, null, 4) + "\n");
