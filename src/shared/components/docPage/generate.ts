import type { Values } from "./configs";

// The preview and the downloadable file share the entire example body.
// Only the injected settings and the site event sink change at the boundary.
export function generateTsx(source: string, values: Values): string {
    // Keep recorded MCP examples byte-identical across checkouts.
    const normalized = source?.replace(/\r\n?/g, "\n");
    const start =
        /const\s+Example\s*=\s*\(\s*\{\s*values\s*(,\s*report)?\s*,?\s*\}\s*:\s*DemoProps\s*\)\s*=>\s*\{/;
    if (!normalized || !start.test(normalized))
        throw Error("Missing example or unexpected Example signature: " + normalized?.split("\n")[0]);
    return normalized
        .replace(/import\s+type\s*\{\s*DemoProps\s*\}\s+from\s+["']\.\.\/configs(?:\.ts)?["'];?\s*/, "")
        .replace(
            start,
            (_: string, events: string | undefined) =>
                "\nconst Example = () => {\n" +
                "    const values: Record<string, string | number | boolean> = " +
                JSON.stringify(values, null, 4).replaceAll("\n", "\n    ") +
                ";\n" +
                (events
                    ? "    const report = (event: string, ...args: unknown[]) => console.log(event, ...args);\n"
                    : "")
        );
}
