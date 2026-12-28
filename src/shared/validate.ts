type Variant = { required: boolean; type: string; literals?: unknown[] };
type Field = {
    name: string;
    type: string;
    required: boolean;
    values?: unknown[];
    variants?: (Variant | null)[];
    conditions: string[];
};
export type CatalogEntry = {
    name: string;
    exportName: string | null;
    kind: string;
    id: string;
    path?: string;
    properties?: Field[];
};
export type Issue = { path: string; reason: string };

function matchesVariant(variant: Variant, value: unknown) {
    if (variant.literals?.length) return variant.literals.includes(value);
    const type = variant.type.replace(/ \| undefined$/, "");
    if (type === "never" || type === "undefined") return false;
    if (["number", "string", "boolean"].includes(type)) return typeof value === type;
    if (type === "string[]") return Array.isArray(value) && value.every((item) => typeof item === "string");
    if (type.endsWith("[]") && !type.includes("|")) return Array.isArray(value);
    return true; // Complex types remain listed for manual review.
}

/** Evaluate a JSON property object without I/O. Shared by the site and the local tooling. */
export function validateEntry(entries: CatalogEntry[], name: string, input: unknown) {
    const errors: Issue[] = [],
        unchecked: Issue[] = [];
    const error = (path: string, reason: string) => errors.push({ path, reason });
    const result = () => ({ valid: errors.length === 0, errors, unchecked });
    const entry = entries.find((e) => e.exportName === name && e.kind === "component");
    if (!entry) error("export", "Unknown component: " + name);
    else if (!entry.properties) error("export", "Missing property metadata for " + name);
    if (!input || typeof input !== "object" || Array.isArray(input)) error("props", "Expected a property object.");
    if (!entry?.properties || errors.length) return result();
    const fields = entry.properties;
    const values = input as Record<string, unknown>;
    const has = (key: string) => Object.hasOwn(values, key) && values[key] !== undefined;
    for (const key of Object.keys(values)) {
        if (!fields.some((p) => p.name === key)) error("props." + key, "Unknown property of " + name);
    }
    for (const p of fields) {
        const path = "props." + p.name;
        if (!has(p.name)) {
            if (p.required) error(path, "Required property is missing.");
            continue;
        }
        const value = values[p.name];
        if (["number", "string", "boolean"].includes(p.type)) {
            if (typeof value !== p.type || (p.type === "number" && !Number.isFinite(value)))
                error(path, "Expected " + p.type);
        } else if (
            p.values?.length &&
            !p.type.split("|").some((part) => ["string", "number"].includes(part.trim()))
        ) {
            if (!p.values.includes(value)) error(path, "Expected one of " + p.values.join(", "));
        } else if (p.type === "ElementIcon") {
            if (!value || typeof value !== "object" || Array.isArray(value))
                error(path, "Expected an icon object.");
            else if (
                !("name" in value) ||
                !Object.hasOwn(value, "name") ||
                typeof value.name !== "string" ||
                !value.name.trim()
            )
                error(path + ".name", "Expected a non-empty icon name.");
            else unchecked.push({ path, reason: "Verify the glyph and optional icon fields at runtime." });
        } else unchecked.push({ path, reason: "Check against TypeScript: " + p.type });
        const conditions = p.conditions?.filter(
            (condition) =>
                !(
                    name === "Button" &&
                    p.name === "caption" &&
                    condition === "Either `caption` or `icon` must be set"
                )
        );
        if (conditions?.length) unchecked.push({ path, reason: conditions.join(" ") });
    }
    if (
        name === "Button" &&
        !(has("caption") && typeof values.caption === "string" && values.caption.trim()) &&
        !has("icon") &&
        !errors.some((issue) => issue.path === "props.caption")
    ) {
        error("props.caption", "Button needs a caption or icon.");
    }
    const variants = fields.find((p) => p.variants?.length)?.variants;
    if (variants && fields.some((p) => p.variants && p.variants.length !== variants.length)) {
        error("export", "Inconsistent property variants.");
    } else if (variants) {
        const failures = variants.map((_, i) => {
            const incompatible = fields.filter((p) => {
                if (!p.variants) return false;
                const v = p.variants[i];
                if (!has(p.name)) return v?.required;
                return !v || !matchesVariant(v, values[p.name]);
            });
            const discriminatorMismatch = incompatible.some(
                (p) => has(p.name) && p.variants?.[i]?.literals?.length
            );
            return { incompatible, discriminatorMismatch };
        });
        if (failures.every(({ incompatible }) => incompatible.length)) {
            const closest = failures.sort(
                (a, b) =>
                    Number(a.discriminatorMismatch) - Number(b.discriminatorMismatch) ||
                    a.incompatible.length - b.incompatible.length
            )[0];
            for (const p of closest.incompatible) {
                const path = "props." + p.name;
                if (!errors.some((issue) => issue.path === path))
                    error(
                        path,
                        has(p.name) ? "Incompatible property combination." : "Required in this combination."
                    );
            }
        }
    }
    return result();
}
