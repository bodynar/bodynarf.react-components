import { spawnSync } from "node:child_process";
import { scriptTimeoutMs } from "./timeouts.mjs";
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
        timeout: scriptTimeoutMs,
        stdio: "inherit"
    });
    if (result.error?.code === "ETIMEDOUT")
        throw Error(script + " timed out after " + scriptTimeoutMs + " ms", { cause: result.error });
    if (result.error) throw Error(script + " failed: " + result.error.message, { cause: result.error });
    if (result.signal) throw Error(script + " stopped by " + result.signal);
    if (result.status !== 0) process.exit(result.status ?? 1);
}
