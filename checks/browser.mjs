import { scenarioTimeoutMs } from "./timeouts.mjs";
import { chromium } from "playwright";
import { preview } from "vite";
import { mkdirSync } from "node:fs";

export async function check(run, options = {}) {
    mkdirSync("test-results", { recursive: true });
    const server = await preview({ ...options, preview: { host: "127.0.0.1", port: 0 } });
    let browser, timeout;
    try {
        try {
            browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
        } catch (error) {
            if (
                process.env.CHROME_PATH ||
                process.platform !== "win32" ||
                !(error instanceof Error) ||
                !error.message.includes("Executable doesn't exist")
            )
                throw error;
            browser = await chromium.launch({ channel: "msedge" });
        }
        const context = await browser.newContext({ reducedMotion: "reduce" });
        const page = await context.newPage();
        page.setDefaultTimeout(10000);
        const errors = [];
        page.on("pageerror", (e) => errors.push(e.message));
        const root = "http://127.0.0.1:" + server.httpServer.address().port + server.config.base;
        // Leave time for cleanup before the runner's hard process timeout.
        const deadline = new Promise((_, reject) => {
            timeout = setTimeout(
                () =>
                    reject(
                        Error(
                            [
                                "Browser scenario timed out: " +
                                    (run.name || process.argv[1] || "inline check"),
                                ...errors
                            ].join("\n")
                        )
                    ),
                scenarioTimeoutMs
            );
        });
        await Promise.race([run(page, root), deadline]);
        if (errors.length) throw Error(errors.join("\n"));
    } finally {
        clearTimeout(timeout);
        try {
            await browser?.close();
        } finally {
            await server.close();
        }
    }
}
