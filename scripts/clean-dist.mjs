import { existsSync, readdirSync, rmSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

// Removes everything from dist/ except the `npm pack` archives (*.tgz). `tsc` writes over the
// previous build, so a module deleted from src/ would otherwise stay in the next release.

const dist = fileURLToPath(new URL("../dist", import.meta.url));

if (existsSync(dist)) {
    for (const entry of readdirSync(dist)) {
        if (entry.endsWith(".tgz")) {
            continue;
        }

        rmSync(join(dist, entry), { recursive: true, force: true, maxRetries: 3 });
    }
}
