import { execFileSync, spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, realpathSync, renameSync, statSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { profile } from "./profile.js";

const [archive, approval, ...rest] = process.argv.slice(2);
const update = approval === "update";
const baseline = update || approval === "baseline";
if (!archive || rest.length || (!baseline && !/^[0-9a-f]{64}$/i.test(approval ?? ""))) {
    console.error("Usage: node visual/check.mjs <archive.tgz> <trusted-sha256|baseline|update>");
    process.exit(2);
}
if (!statSync(archive, { throwIfNoEntry: false })?.isFile()) {
    console.error("Expected an existing package archive:", archive);
    process.exit(2);
}
const root = fileURLToPath(new URL(".", import.meta.url));
const input = realpathSync(archive);
const snapshots = resolve(root, "snapshots");
const artifacts = resolve(root, "artifacts");
const bind = (source, target, readonly = true) => {
    if (/[,"=\r\n]/.test(source)) throw new Error("Unsupported Docker mount path: " + source);
    return "type=bind,src=" + source + ",dst=" + target + (readonly ? ",readonly" : "");
};
mkdirSync(artifacts, { recursive: true });
const run = mkdtempSync(resolve(artifacts, "run-"));
const cidfile = resolve(run, "container.id");
const output = resolve(run, "output");
mkdirSync(output);
const target = update ? resolve(run, "new-snapshots") : snapshots;
if (update) mkdirSync(target);
const mounts = [
    "--mount",
    bind(resolve(snapshots, "environment.json"), "/reference-environment.json"),
    "--mount",
    bind(input, "/input.tgz"),
    "--mount",
    bind(target, "/home/pwuser/suite/snapshots", !update),
    "--mount",
    bind(output, "/home/pwuser/suite/artifacts", false)
];
console.log("Visual diagnostics:", output);
const image = execFileSync(
    "docker",
    [
        "build",
        "--quiet",
        "--platform=linux/amd64",
        "--build-context",
        "button-example=" + resolve(root, "../examples/src/button/themes"),
        "--build-context",
        "summary-example=" + resolve(root, "../examples/src/stat/themes"),
        "--build-context",
        "filters-example=" + resolve(root, "../examples/src/search/themes"),
        "--build-context",
        "table-example=" + resolve(root, "../examples/src/complexTable/themes"),
        "--build-context",
        "registry-example=" + resolve(root, "../examples/src/registry"),
        root
    ],
    {
        encoding: "utf8",
        timeout: 600000,
        stdio: ["ignore", "pipe", "inherit"]
    }
).trim();
if (!/^sha256:[a-f0-9]{64}$/.test(image)) throw new Error("Expected an immutable Docker image ID");
try {
    execFileSync(
        "docker",
        [
            "run",
            "--cidfile",
            cidfile,
            "--rm",
            "--init",
            "--network=none",
            "--platform=linux/amd64",
            "--shm-size=1g",
            "--cap-drop=ALL",
            "--security-opt=no-new-privileges",
            ...mounts,
            image,
            update ? "update" : "check",
            baseline ? profile.archiveSHA256 : approval.toLowerCase(),
            baseline ? profile.version : profile.candidateVersion
        ],
        { stdio: "inherit", timeout: 600000, killSignal: "SIGKILL" }
    );
} catch (error) {
    if (statSync(cidfile, { throwIfNoEntry: false })?.isFile()) {
        const id = readFileSync(cidfile, "utf8").trim();
        if (/^[0-9a-f]{64}$/.test(id)) spawnSync("docker", ["rm", "--force", id], { stdio: "ignore", timeout: 15000 });
    }
    throw error;
}
if (update) {
    const backup = resolve(run, "previous-snapshots");
    renameSync(snapshots, backup);
    try {
        renameSync(target, snapshots);
    } catch (error) {
        renameSync(backup, snapshots);
        throw error;
    }
    console.log("Previous snapshots:", backup);
}
