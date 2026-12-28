import { mkdirSync, writeFileSync } from "node:fs";
export function writeMarkdown(out, entries, version, staging) {
    const byName = new Map(entries.map((e) => [e.name, e]));

    const folder = (e) => (e.kind === "hook" ? "hooks" : "components");
    const link = (e) => folder(e) + "/" + e.id + ".md";
    const relatedLink = (name) => {
        const target = byName.get(name);
        if (!target) throw Error("Missing related catalog entry: " + name);
        return "[" + name + "](../" + link(target) + ")";
    };
    function describe(part, title) {
        const lines = ["## " + title, ""];
        for (const p of part.properties ?? []) {
            lines.push(
                "### " + p.name + (p.required ? " (required)" : ""),
                "",
                "    " + (p.event ?? p.type),
                "",
                p.description || "No description in the package.",
                ""
            );
            if (p.default != null) lines.push("Default: " + p.default, "");
            if (p.values?.length) lines.push("Values: " + p.values.join(", "), "");
            if (p.deprecated != null) lines.push("Deprecated: " + p.deprecated, "");
        }
        for (const [key, child] of Object.entries(part.parts ?? {})) {
            lines.push(...describe(child, title + "." + key));
        }
        return lines;
    }
    const index = [
        "# BBR.Components " + version,
        "",
        "> Public React API for the installed package.",
        "",
        "## Package",
        "",
        "[Catalog](ai/" +
            version +
            "/catalog.json) · [Tokens](ai/" +
            version +
            "/tokens.json) · [Migration](ai/" +
            version +
            "/migration.md) · [Local MCP server](mcp.md)",
        ""
    ];
    const full = [];
    for (const kind of ["component", "stylesheet", "hook"]) {
        index.push("## " + kind[0].toUpperCase() + kind.slice(1) + "s", "");
        for (const e of entries.filter((e) => e.kind === kind)) {
            mkdirSync(out + "/" + folder(e), { recursive: true });
            const path = "ai/" + version + "/" + link(e);
            const lines = [
                "# " + e.name + " · " + version,
                "",
                e.purpose,
                "",
                "    " + e.importStatement,
                "",
                ...(e.signatures?.map((s) => "    " + s) ?? []),
                "",
                "Accessibility: " + e.accessibility.join(", "),
                ""
            ];
            if (e.classes?.length) lines.push(e.classes.join(", "), "");
            if (e.properties) lines.push(...describe(e, e.name));
            if (e.related?.length) lines.push("Related: " + e.related.map(relatedLink).join(", "), "");
            for (const example of e.examples ?? []) lines.push("[Working TSX](../" + example.path + ")", "");
            for (const p of e.patterns ?? []) lines.push("[" + p.title + "](../" + p.path + ")", "");
            const text = lines.join("\n");
            writeFileSync(out + "/" + link(e), text);
            full.push(text.replaceAll("](../", "](ai/" + version + "/"));
            index.push("- [" + e.name + "](" + path + "): " + e.purpose.split("\n")[0]);
        }
        index.push("");
    }
    writeFileSync(staging + "/llms.txt", index.join("\n"));
    writeFileSync(staging + "/llms-full.txt", [...index, ...full].join("\n"));
}
