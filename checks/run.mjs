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
    const result = spawnSync(process.execPath, ["checks/" + script + ".mjs"], {
        cwd: new URL("../", import.meta.url),
        timeout: 10 * 60 * 1000,
        stdio: "inherit"
    });
    if (result.error) throw result.error;
    if (result.signal) throw Error(script + " stopped by " + result.signal);
    if (result.status !== 0) process.exit(result.status ?? 1);
}
