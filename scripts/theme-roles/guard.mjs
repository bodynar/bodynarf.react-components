import { registerHooks, syncBuiltinESMExports } from "node:module";
import net from "node:net";
import dgram from "node:dgram";
import dns from "node:dns";

const attempts = { network: 0, imports: 0 };
function deny(type, detail = "") {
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
dgram.createSocket = block;
dns.lookup = block;
dns.promises.lookup = block;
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
process.on("exit", () => {
    if (attempts.network || attempts.imports) process.exitCode = 1;
    console.error(JSON.stringify(attempts));
});

// Each probe catches the exception deliberately. The process must still fail.
switch (process.argv[2]) {
    case "network":
        try {
            await fetch("https://offline.invalid/");
        } catch {
            /* counted at exit */
        }
        break;
    case "imports":
    case "parent":
        try {
            await import(process.argv[2] === "parent" ? "./convert.mjs" : "forbidden-test-package");
        } catch {
            /* counted at exit */
        }
        break;
    default:
        await import("./generate.mjs");
}
