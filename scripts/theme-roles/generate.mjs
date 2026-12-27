import { readFileSync } from "node:fs";
import { convert } from "./convert.mjs";

const read = (file) => JSON.parse(readFileSync(file, "utf8"));

try {
    const manifest = read(new URL("../../docs/ideas/edops/roles.json", import.meta.url));
    const input = read(process.argv[2] ?? new URL("./neutral.json", import.meta.url));
    process.stdout.write(convert(manifest, input));
} catch (error) {
    console.error(error.message);
    process.exitCode = 1;
}
