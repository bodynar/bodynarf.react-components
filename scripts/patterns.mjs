import { readFileSync, mkdirSync, writeFileSync } from "node:fs";
import { standalone } from "../checks/standalone.mjs";
import { patternActions } from "../checks/patterns.mjs";
const patterns = JSON.parse(readFileSync("patterns/index.json"));
const files = Object.fromEntries(patterns.map((p) => [p.id, readFileSync("patterns/" + p.id + ".tsx", "utf8")]));
export async function publishPatterns(out, entries, version) {
    await standalone(files, patternActions);
    mkdirSync(out + "/patterns", { recursive: true });
    for (const pattern of patterns) {
        const { id, title, related, data, usage, states } = pattern;
        const path = "patterns/" + id + ".md";
        const text = [
            "# " + title + " · " + version,
            "",
            related.join(", "),
            "",
            "## Sample data",
            "",
            data,
            "",
            "## Usage and common mistakes",
            "",
            usage,
            "",
            "## Loading, empty and error states",
            "",
            states,
            "",
            "## Accessibility and small screens",
            "",
            "Keep the tab order consistent with the reading order. Label controls, announce updates and allow wide content to scroll locally.",
            "",
            "[Run the TSX example](" + id + ".tsx)",
            ""
        ].join("\n");
        writeFileSync(out + "/" + path, text);
        writeFileSync(out + "/patterns/" + id + ".tsx", files[id]);
        for (const name of related) {
            const entry = entries.find((e) => e.name === name);
            if (!entry) throw Error(id + " unknown export " + name);
            (entry.patterns ??= []).push({ id, title, path });
        }
    }
    writeFileSync(out + "/patterns/index.json", JSON.stringify({ version, patterns }, null, 2));
}
if (process.argv.includes("--test-patterns")) await standalone(files, patternActions);
