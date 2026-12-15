import { createInterface } from "node:readline/promises";

// `npm publish` cannot be undone, so `release` prints the file list and stops here until
// the list is confirmed. Without a terminal (CI, pipe) there is nobody to ask.

if (process.stdin.isTTY) {
    const answer = await createInterface({ input: process.stdin, output: process.stdout })
        .question("Publish this file list? (y/N) ");

    if (!["y", "yes"].includes(answer.trim().toLowerCase())) {
        console.log("Publishing cancelled.");
        process.exit(1);
    }
}
