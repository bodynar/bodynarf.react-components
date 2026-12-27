import { spawnSync } from "node:child_process";
for (const script of [
    "navigation",
    "reference",
    "editors",
    "features",
    "programmatic",
    "ai-native",
    "portals",
    "copy",
    "pilot",
    "coverage",
    "visual"
]) {
    console.log("Checking", script);
    const result = spawnSync(process.execPath, ["checks/" + script + ".mjs"], { stdio: "inherit" });
    if (result.status !== 0) process.exit(result.status ?? 1);
}
