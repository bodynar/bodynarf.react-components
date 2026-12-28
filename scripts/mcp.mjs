import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { loadCatalog, catalogRoot, readDocument, CatalogError, versionPattern } from "./load-catalog.mjs";
import { validateProps } from "./validate-props.mjs";
import { preview } from "./preview.mjs";

const scopes = {
    choice: ["Progress", "CircularMeter"],
    form: ["Text", "Button"],
    table: ["ComplexTable", "useComplexTable"],
    portal: ["ModalWrapper", "Button"]
};
const args = process.argv.slice(2);
if (args.length && (args.length !== 2 || args[0] !== "--benchmark" || !Object.hasOwn(scopes, args[1])))
    throw Error("Invalid server arguments");
const allowed = args.length ? scopes[args[1]] : null;
const server = new McpServer({ name: "bbr-docs", version: "1.0.0" });
const identifier = z.string().regex(/^[A-Za-z][A-Za-z0-9_-]{0,80}$/);
const version = z.string().max(64).regex(versionPattern).describe("Exact installed package version, e.g. 2.0.0");
const values = z.record(z.string().max(80), z.unknown()).refine((input) => {
    const stack = [[input, 0]];
    let count = 0;
    while (stack.length) {
        const [node, depth] = stack.pop();
        if (++count > 2048 || depth > 16 || (typeof node === "string" && node.length > 16384)) return false;
        if (node && typeof node === "object") {
            if (Object.keys(node).length > 512) return false;
            for (const child of Object.values(node)) stack.push([child, depth + 1]);
        }
    }
    return true;
}, "Properties exceed the supported size or depth");
const component = { exportName: identifier };
const read = (file) => readDocument(catalogRoot, file);
const summarize = ({ name, kind, exportName, importStatement, purpose, constraints }) => ({
    name,
    kind,
    exportName,
    importStatement,
    purpose,
    constraints
});
const compact = ({ properties, signatures, accessibility, ...rest }) => ({
    ...summarize(rest),
    accessibility,
    signatures,
    properties: properties?.map(({ name, type, required, description, defaultValue, values }) => ({
        name,
        type,
        required,
        description,
        defaultValue,
        values
    }))
});

function register(name, description, shape, execute) {
    server.registerTool(
        name,
        {
            description,
            inputSchema: z.strictObject({ ...shape, version }),
            annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false }
        },
        async (input) => {
            try {
                const catalog = loadCatalog(input.version);
                const entries = allowed
                    ? catalog.entries.filter((e) => allowed.includes(e.exportName))
                    : catalog.entries;
                const entry = input.exportName
                    ? entries.find((e) => e.exportName === input.exportName)
                    : undefined;
                if (input.exportName && !entry) throw new CatalogError("Unknown export in this catalog");
                const directory = catalog.version + "/";
                const result = await execute(input, { directory, entries, entry });
                const text = JSON.stringify({ version: catalog.version, schema: catalog.schema, result });
                if (text.length > 2_000_000) throw new CatalogError("Response exceeds the size limit");
                if (
                    allowed &&
                    /eyJ[\w-]+\.|-----BEGIN|AKIA[0-9A-Z]{16}|(?:gh[pousr]_|github_pat_|sk-|xox[baprs]-|glpat-)[\w-]{12,}|secret|password|api[-_]?key|bearer |private key|access[-_]?token|https?:\/\/|process\.env|@app\/|[\w.%+-]+@[\w.-]+\.[a-z]{2,}/i.test(
                        text
                    )
                )
                    throw Error("Content unavailable for this benchmark");
                return { content: [{ type: "text", text }] };
            } catch (error) {
                // Do not leak filesystem paths or arbitrary request values on operational failures.
                const message = allowed
                    ? "Check the version and component for this task."
                    : error instanceof CatalogError
                      ? error.message
                      : "Documentation or settings unavailable. Check the arguments and run npm run build.";
                return { isError: true, content: [{ type: "text", text: message }] };
            }
        }
    );
}
register(
    "search_components",
    "Search public component and hook names and purposes.",
    { query: z.string().max(160) },
    ({ query }, { entries }) => {
        const term = query.trim().toLowerCase();
        return entries.filter((e) => (e.name + " " + e.purpose).toLowerCase().includes(term)).map(summarize);
    }
);
register(
    "get_component_api",
    "Read the public API, usage constraints and import of a component or hook.",
    component,
    (_, { entry }) => (allowed ? compact(entry) : entry)
);
register(
    "get_component_examples",
    "Get verified standalone TSX examples, if available.",
    component,
    (_, { directory, entry }) =>
        (entry.examples ?? []).map((example) => {
            if (example.path !== "examples/" + entry.id + "-basic.tsx")
                throw new CatalogError("Unexpected example path");
            const source = read(directory + example.path);
            return allowed ? { id: example.id, source } : { ...example, source };
        })
);
register(
    "validate_props",
    "Check JSON properties and report unchecked constraints. Handlers require TypeScript.",
    { ...component, values },
    ({ version, exportName, values }) => validateProps(version, exportName, values)
);
if (!allowed) {
    register(
        "get_usage_pattern",
        "List patterns or get the guide and TSX for a pattern id.",
        { id: identifier.optional() },
        ({ id, version: catalogVersion }, { directory }) => {
            const manifest = JSON.parse(read(directory + "patterns/index.json"));
            const patterns = manifest?.patterns;
            if (
                manifest?.version !== catalogVersion ||
                !Array.isArray(patterns) ||
                !patterns.length ||
                patterns.some((p) => typeof p?.id !== "string" || !/^[a-z][a-z0-9-]*$/.test(p.id))
            )
                throw new CatalogError("Invalid generated patterns. Run npm run build.");
            if (!id) return patterns;
            const item = patterns.find((p) => p.id === id);
            if (!item) throw new CatalogError("Unknown pattern");
            return {
                ...item,
                markdown: read(directory + "patterns/" + item.id + ".md"),
                source: read(directory + "patterns/" + item.id + ".tsx")
            };
        }
    );
    register("get_design_tokens", "Read the package design tokens.", {}, (_, { directory }) =>
        JSON.parse(read(directory + "tokens.json"))
    );
    register(
        "get_migration_guide",
        "Read the migration guide shipped with this target version.",
        {},
        (_, { directory }) => read(directory + "migration.md")
    );
    register(
        "get_preview_url",
        "Get a reproducible Sandbox link and TSX for shareable settings.",
        { ...component, values: values.optional(), scenario: identifier.optional() },
        (input) => preview(input)
    );
}
await server.connect(new StdioServerTransport());
