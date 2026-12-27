import { type Values, configs, invalid } from "./configs.ts";

export const presets: Record<string, Record<string, Values>> = {
    Button: {
        confirm: { caption: "Confirm", style: "success", rounded: true },
        remove: { caption: "Delete", style: "danger", icon: "trash" }
    },
    Color: { ocean: { value: "#0077cc", preview: "left" } },
    Dropdown: { cities: { items: "Cities", searchable: true } },
    ModalWrapper: { details: { children: "Details", title: "Details" } },
    ComplexTable: { empty: { items: "Empty" }, compact: { pageSize: 1 } }
};
export type LinkEntry = {
    name: string;
    path: string;
    properties?: Array<{ name: string; type: string; values?: (string | number)[] }>;
};
const icons = ["check", "heart", "plus", "star", "pencil", "trash", "gear", "arrow-right"];
export const iconChoices = icons;
export function isAllowed(entry: LinkEntry, key: string, value: unknown) {
    const config = configs[entry.name];
    if (!config?.fields.includes(key)) return false;
    if (entry.name === "Button" && key === "caption")
        return (
            typeof value === "string" &&
            ["Save", "Send", "Cancel", "Edit", "Publish", "Confirm", "Delete", "Continue", "Apply", "Submit"].includes(
                value
            )
        );
    const prop = entry.properties?.find((p) => p.name === key);
    const choices = config.options?.[key] ?? (key === "icon" ? icons : prop?.values);
    if (choices?.length) return typeof value === "string" && choices.some((option) => option === value);
    const initial = config.initial[key];
    if (typeof initial === "boolean" || prop?.type === "boolean") return typeof value === "boolean";
    if (typeof initial === "number" || prop?.type === "number") {
        const [min, max] = (
            {
                pageSize: [1, 4],
                length: [2, 8],
                step: [1, 100],
                columns: [1, 6],
                lines: [1, 10],
                rows: [1, 20],
                maxVisible: [1, 3]
            } as Record<string, number[]>
        )[key] ?? [0, 100];
        return typeof value === "number" && Number.isInteger(value) && value >= min && value <= max;
    }
    return entry.name === "Color" && key === "value" && typeof value === "string" && /^#[0-9a-f]{6}$/i.test(value);
}
export function scenario(name: string, id: string): Values {
    return { ...configs[name].initial, ...presets[name]?.[id] };
}
export function encode(entry: LinkEntry, version: string, id: string, values: Values) {
    if (id !== "default" && !Object.hasOwn(presets[entry.name] ?? {}, id)) throw Error("Unknown scenario");
    const base = scenario(entry.name, id);
    const props = Object.fromEntries(
        Object.entries(values).filter(([k, v]) => v !== base[k] && isAllowed(entry, k, v))
    );
    // A user can remove an optional preset field by restoring its package default.
    const removed = Object.keys(base).filter(
        (key) => !Object.hasOwn(values, key) && !Object.hasOwn(configs[entry.name].initial, key)
    );
    const omitted = Object.keys(values).filter((k) => values[k] !== base[k] && !Object.hasOwn(props, k));
    const query = new URLSearchParams({ tab: "sandbox", v: version, scenario: id, props: JSON.stringify(props) });
    if (removed.length) query.set("unset", removed.join(","));
    return { href: "#" + entry.path + "?" + query, omitted };
}
export function restore(entry: LinkEntry, version: string, search: string) {
    const query = new URLSearchParams(search);
    const fallback = { id: "default", values: configs[entry.name].initial, applied: false };
    if (query.get("v") !== version || search.length > 4096) return fallback;
    const id = query.get("scenario");
    if (!id || (id !== "default" && !Object.hasOwn(presets[entry.name] ?? {}, id))) return fallback;
    try {
        const props = JSON.parse(query.get("props") ?? "null");
        if (
            !props ||
            typeof props !== "object" ||
            Array.isArray(props) ||
            Object.entries(props).some(([k, v]) => !isAllowed(entry, k, v))
        )
            return fallback;
        const values: Values = { ...scenario(entry.name, id), ...props };
        const unset = query.get("unset");
        if (unset)
            for (const key of unset.split(",")) {
                if (
                    !Object.hasOwn(presets[entry.name]?.[id] ?? {}, key) ||
                    Object.hasOwn(configs[entry.name].initial, key) ||
                    Object.hasOwn(props, key)
                )
                    return fallback;
                delete values[key];
            }
        return invalid(entry.name, values) ? fallback : { id, values, applied: true };
    } catch {
        return fallback;
    }
}
