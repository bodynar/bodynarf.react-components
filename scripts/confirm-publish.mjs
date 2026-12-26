import { createInterface } from "node:readline/promises";

// `npm publish` cannot be undone, so `release` prints the file list and stops here until
// the list is confirmed. Without a terminal (CI, pipe) there is nobody to ask.

if (!process.stdin.isTTY) {
    if (process.env.BBR_CONFIRM_PUBLISH !== "yes") {
        console.error("Publishing cancelled. Non-interactive publishing requires BBR_CONFIRM_PUBLISH=yes.");
        process.exitCode = 1;
    }
} else {
    const prompt = createInterface({ input: process.stdin, output: process.stdout });
    try {
        const answer = await prompt.question("Publish this file list? (y/N) ");
        if (!["y", "yes"].includes(answer.trim().toLowerCase())) {
            console.log("Publishing cancelled.");
            process.exitCode = 1;
        }
    } finally {
        prompt.close();
    }
}
