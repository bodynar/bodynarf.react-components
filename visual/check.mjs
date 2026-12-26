import { execFileSync } from "node:child_process";
import { mkdirSync, realpathSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const [archive, mode = "check", ...rest] = process.argv.slice(2);
if (!archive || rest.length || !["check", "update"].includes(mode)) {
    throw new Error("Usage: node visual/check.mjs <archive.tgz> [check|update]");
}
const root = fileURLToPath(new URL(".", import.meta.url));
const input = realpathSync(archive);
const snapshots = resolve(root, "snapshots");
const artifacts = resolve(root, "artifacts");
for (const path of [snapshots, artifacts]) mkdirSync(path, { recursive: true });

const image = "bbr-visual:2.1";
const docker = (...args) => execFileSync("docker", args, { stdio: "inherit" });
docker("build", "--platform=linux/amd64", "-t", image, root);
docker(
    "run",
    "--rm",
    "--init",
    "--network=none",
    "--platform=linux/amd64",
    "--shm-size=1g",
    "--mount",
    `type=bind,src=${input},dst=/input.tgz,readonly`,
    "--mount",
    `type=bind,src=${snapshots},dst=/suite/snapshots${mode === "check" ? ",readonly" : ""}`,
    "--mount",
    `type=bind,src=${artifacts},dst=/suite/artifacts`,
    image,
    mode
);
