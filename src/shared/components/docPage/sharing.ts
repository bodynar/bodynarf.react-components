import { type Values, configs, invalid, validNumber } from "./configs.ts";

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
export const iconChoices = Object.freeze(icons);
const maxQueryLength = 4096;
export function isAllowed(entry: LinkEntry, key: string, value: unknown) {
    const config = configs[entry.name];
    if (!Object.hasOwn(configs, entry.name) || !config.fields.includes(key)) return false;
    if (entry.name === "Button" && key === "caption")
        return (
            typeof value === "string" &&
            [
                "Save",
                "Send",
                "Cancel",
                "Edit",
                "Publish",
                "Confirm",
                "Delete",
                "Continue",
                "Apply",
                "Submit"
            ].includes(value)
        );
    const prop = entry.properties?.find((p) => p.name === key);
    const choices = config.options?.[key] ?? (key === "icon" ? icons : prop?.values);
    if (choices?.length) return choices.some((option) => option === value);
    const initial = config.initial[key];
    if (typeof initial === "boolean" || prop?.type === "boolean") return typeof value === "boolean";
    if (typeof initial === "number" || prop?.type === "number") {
        return validNumber(key, value);
    }
    return entry.name === "Color" && key === "value" && typeof value === "string" && /^#[0-9a-f]{6}$/i.test(value);
}
export function scenario(name: string, id: string): Values {
    if (!Object.hasOwn(configs, name)) throw Error("Unknown component");
    if (id !== "default" && !Object.hasOwn(presets[name] ?? {}, id)) throw Error("Unknown scenario");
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
    if (query.toString().length + 1 > maxQueryLength) throw Error("Settings URL too long");
    return { href: "#" + entry.path + "?" + query, omitted };
}
export function restore(entry: LinkEntry, version: string, search: string) {
    const fallback = { id: "default", values: scenario(entry.name, "default"), applied: false };
    if (search.length > maxQueryLength) return fallback;
    const query = new URLSearchParams(search);
    if (query.get("v") !== version) return fallback;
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
    } catch (error) {
        if (!(error instanceof SyntaxError)) throw error;
        return fallback;
    }
}
