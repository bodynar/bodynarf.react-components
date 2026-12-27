import { registerHooks, syncBuiltinESMExports } from "node:module";
import net from "node:net";
import dgram from "node:dgram";
import dns from "node:dns";

const attempts = { network: 0, imports: 0 };
function deny(type) {
    attempts[type]++;
    throw new Error("Offline conversion attempted " + type);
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

const allowed = new Set(["node:fs", "./generate.mjs", "./convert.mjs"]);
registerHooks({
    resolve(specifier, context, next) {
        if (!allowed.has(specifier)) deny("imports");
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
        try {
            await import("forbidden-test-package");
        } catch {
            /* counted at exit */
        }
        break;
    default:
        await import("./generate.mjs");
}
