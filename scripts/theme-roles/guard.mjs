import { registerHooks, syncBuiltinESMExports } from "node:module";
import net from "node:net";
import { writeSync } from "node:fs";

const attempts = { network: 0, imports: 0 };
function deny(type, detail = "") {
    // The parent observes the event even when the caller catches the exception.
    writeSync(2, "BBR blocked " + type + "\n");
    attempts[type]++;
    throw new Error("Offline conversion attempted " + type + detail);
}
const block = () => deny("network");
globalThis.fetch = block;
globalThis.WebSocket = class {
    constructor() {
        block();
    }
};
net.Socket.prototype.connect = block;
// Neither DNS nor UDP is a dependency. Refuse access to the entire modules, as
// well as subprocess and worker APIs, through both ESM and the direct Node API.
Object.defineProperty(process, "getBuiltinModule", {
    configurable: false,
    writable: false,
    value: () => deny("imports", ": direct builtin lookup")
});
syncBuiltinESMExports();

// Only the audited entry point and its two dependencies. Docker isolates the process.
const generator = new URL("./generate.mjs", import.meta.url).href;
const converter = new URL("./convert.mjs", import.meta.url).href;
const allowed = new Map([
    [import.meta.url, new Set(["./generate.mjs"])],
    [generator, new Set(["node:fs", "./convert.mjs"])],
    [converter, new Set(["node:fs"])]
]);
registerHooks({
    resolve(specifier, context, next) {
        if (!allowed.get(context.parentURL)?.has(specifier)) deny("imports", ": " + specifier + " from " + context.parentURL);
        return next(specifier, context);
    }
});

// Only isolated probes deliberately catch failures. No exit listener is needed.
const probes = new Map([
    ["network", () => fetch("https://offline.invalid/")],
    ["imports", () => import("forbidden-test-package")],
    ["parent", () => import("./convert.mjs")],
    ["builtin", () => process.getBuiltinModule("fs")],
    ["dns", () => import("node:dns")],
    ["udp", () => import("node:dgram")]
]);
const probe = probes.get(process.argv[2]);
if (probe) {
    try {
        await probe();
    } catch {
        // The parent must still see the denial, not just a failed module load.
    }
} else {
    await import("./generate.mjs");
}
if (attempts.network || attempts.imports) process.exitCode = 1;
writeSync(2, "BBR counts " + JSON.stringify(attempts) + "\n");
