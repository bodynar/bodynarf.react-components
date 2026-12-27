import type { Values } from "./configs";

// The preview and the downloadable file share the entire example body.
// Only the injected settings and the site event sink change at the boundary.
export function generateTsx(source: string, values: Values): string {
    const start = /const Example = \(\{\s*values(,\s*report)?\s*\}: DemoProps\) => \{/;
    if (!start.test(source)) throw Error("Unexpected example signature");
    return source
        .replace(/import type \{ DemoProps \} from "\.\.\/configs";\s*/, "")
        .replace(
            start,
            (_, events) =>
                "\nconst Example = () => {\n" +
                "    const values: Record<string, string | number | boolean> = " +
                JSON.stringify(values, null, 4).replaceAll("\n", "\n    ") +
                ";\n" +
                (events
                    ? "    const report = (event: string, ...args: unknown[]) => console.log(event, ...args);\n"
                    : "")
        );
}
