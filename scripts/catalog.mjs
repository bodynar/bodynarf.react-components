import { mkdirSync, writeFileSync, readFileSync } from "node:fs";
import { components, version, symbols, checker, describe, inspect, dir, pkg } from "./metadata.mjs";

const schema = 1;
// Standalone documents share a directory. Only rewrite the local link target.
export function normalizeMigrationLinks(text) {
    return text
        .replace(/(\]\(\s*<?(?:\.\/)?)MIGRATION\.md(?=[#?)>\s])/g, "$1migration.md")
        .replace(/^( {0,3}\[[^\]\r\n]+\]:[ \t]*<?(?:\.\/)?)MIGRATION\.md(?=[#?>\s]|$)/gm, "$1migration.md")
        .replace(/(<a\b[^>]*?\shref\s*=\s*["'](?:\.\/)?)MIGRATION\.md(?=[#?"'])/gi, "$1migration.md");
}

export function createCatalog(staging) {
    const out = staging + "/ai/" + version;
    mkdirSync(out, { recursive: true });
    const related = [
        ["ComplexTable", "useComplexTable", "Table", "Paginator", "Search"],
        ["NotificationContainer", "useNotification"],
        ["ModalWrapper", "ConfirmDialog", "SidePanel", "useOverlay"],
        ["Text", "Multiline", "Password", "MaskInput"],
        ["Dropdown", "Multiselect", "AutoComplete"],
        ["Button", "SplitButton", "MenuButton"],
        ["ToggleButtonGroup", "ToggleButton", "SegmentedControl"],
        ["Color", "Text"],
        ["Calendar", "DateInput", "DateRangePicker"]
    ];
    const records = [...components];
    const toggleGroup = symbols.get("ToggleButtonGroup");
    if (toggleGroup && !records.some((c) => c.name === "ToggleButtonGroup")) {
        records.push({
            name: "ToggleButtonGroup",
            id: "toggleButtonGroup",
            kind: "component",
            importPath: pkg,
            description: describe(toggleGroup),
            ...inspect(checker.getTypeOfSymbol(toggleGroup), "ToggleButtonGroup")
        });
    }
    for (const [name, symbol] of symbols) {
        if (!/^use[A-Z]/.test(name)) continue;
        const signatures = checker.getTypeOfSymbol(symbol).getCallSignatures();
        if (!signatures.length) continue;
        records.push({
            id: name,
            name,
            kind: "hook",
            importPath: pkg,
            description: describe(symbol),
            signatures: signatures.map((s) => checker.signatureToString(s, undefined, 1))
        });
    }

    const entries = records.map((record) => {
        const { name, kind, importPath, properties = [] } = record;
        const links = related
            .filter((group) => group.includes(name))
            .flat()
            .filter((n) => n !== name);
        const constraints = properties.flatMap((p) => p.conditions.map((rule) => p.name + ": " + rule));
        if (kind === "hook") constraints.push("Call at the top level of a React component or custom hook.");
        if (kind === "stylesheet") constraints.push("Import once and apply a class name.");
        const accessibility = properties
            .filter((p) => /aria|label|focus|keyboard/i.test(p.name))
            .map((p) => p.name);
        return {
            ...record,
            schema,
            version,
            exportName: kind === "stylesheet" ? null : name,
            importStatement:
                kind === "stylesheet"
                    ? 'import "' + importPath + '";'
                    : "import { " + name + ' } from "' + importPath + '";',
            purpose: record.description || record.jsDoc || record.signatures?.[0],
            related: [...new Set(links)],
            constraints: [...(record.constraints ?? []), ...constraints],
            accessibility: accessibility.length
                ? accessibility
                : [
                      kind === "stylesheet"
                          ? "Respect reduced motion."
                          : "Verify keyboard navigation and the accessible name of the rendered control."
                  ]
        };
    });
    const names = new Set(entries.map((entry) => entry.name));
    for (const item of entries) {
        if (!item.purpose) throw Error(item.name + ": missing purpose");
        if (typeof item.id !== "string" || !/^[\w-]+$/.test(item.id))
            throw Error(item.name + ": invalid catalog ID");
        for (const name of item.related)
            if (!names.has(name)) throw Error(item.name + ": missing related entry " + name);
    }
    const tokens = Object.fromEntries(
        [...readFileSync(dir + "/styles/tokens.scss", "utf8").matchAll(/^\s*(--bbr-[\w-]+):\s*([^;]+);/gm)].map(
            ([, name, value]) => [name, value]
        )
    );
    for (const file of ["MIGRATION.md", "changelog.md", "readme.md", "COMPONENTS.md", "LICENSE"]) {
        writeFileSync(
            out + "/" + (file === "MIGRATION.md" ? "migration.md" : file),
            normalizeMigrationLinks(readFileSync(dir + "/" + file, "utf8"))
        );
    }
    writeFileSync(out + "/tokens.json", JSON.stringify({ schema, version, tokens }, null, 2));
    console.log("Catalog:", entries.length, "entries,", Object.keys(tokens).length, "tokens");
    return { out, entries, schema, version };
}
