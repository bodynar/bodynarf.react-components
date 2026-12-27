import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { unpack } from "./archive.mjs";
import { profile } from "./profile.js";
import { mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { chromium } from "@playwright/test";

const json = (file) => JSON.parse(readFileSync(file, "utf8"));
const [mode, sha256, versionExpected] = process.argv.slice(2);
assert.ok(["check", "update"].includes(mode), "Choose check or update");
assert.notEqual(process.getuid(), 0, "The runner must not be root");
if (mode === "update") assert.equal(versionExpected, profile.version, "Only " + profile.version + " may replace the references");
if (versionExpected === profile.version) assert.equal(sha256, profile.archiveSHA256, "Expected the reviewed baseline");
else assert.equal(versionExpected, profile.candidateVersion);
const destination = "node_modules/@bodynarf/react.components";
mkdirSync("node_modules/@bodynarf", { recursive: true });
mkdirSync("artifacts", { recursive: true });
assert.ok(statSync("/input.tgz").size <= 16 * 1024 * 1024, "Compressed package exceeds 16 MiB");
await unpack(readFileSync("/input.tgz"), sha256, destination);
const manifest = json(destination + "/package.json");
assert.equal(manifest.name, profile.package);
assert.equal(manifest.version, versionExpected);
const version = (pkg) => json("node_modules/" + pkg + "/package.json").version;
const os = readFileSync("/etc/os-release", "utf8").match(/^PRETTY_NAME="([^"]+)"$/m)?.[1];
assert.ok(os, "The pinned Linux image must provide PRETTY_NAME");
const browser = await chromium.launch();
let chromiumVersion;
try {
    chromiumVersion = browser.version();
} finally {
    await browser.close();
}
const environment = {
    chromium: chromiumVersion,
    playwright: version("@playwright/test"),
    react: version("react"),
    reactDom: version("react-dom"),
    bulma: [version("bulma"), version("bulma-modern")],
    icons: version("bootstrap-icons"),
    font: version("@fontsource/inter"),
    platform: process.platform,
    arch: process.arch,
    os,
    node: process.version
};
writeFileSync("artifacts/environment.json", JSON.stringify({ observed: environment, sha256, version: manifest.version, profile }, null, 4));
console.log("Verified", manifest.name, manifest.version, sha256);
for (const key of ["playwright", "react", "reactDom", "bulma", "icons"]) assert.deepEqual(environment[key], profile[key], key);
const reference = "snapshots/environment.json";
assert.deepEqual(environment, json("/reference-environment.json"), "Rendering environment differs from the baseline");

// Leave time for both phases within the ten-minute container limit.
const phaseTimeout = 270_000;
const run = (...args) => execFileSync("npm", args, { stdio: "inherit", timeout: phaseTimeout });
run("run", "build");
process.env.BBR_REFERENCE = String(versionExpected === profile.version);
run("test", "--", "--max-failures=1", "--update-snapshots=" + (mode === "update" ? "all" : "none"));
// Updates use a fresh output directory. Copy the verified environment alongside the new screenshots.
if (mode === "update") writeFileSync(reference, JSON.stringify(environment, null, 4) + "\n");
