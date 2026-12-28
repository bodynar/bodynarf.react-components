import { extra } from "./extra.ts";
export const frameStringLimit = 32768;
export type Values = Record<string, string | number | boolean>;
export type DemoProps = { values: Values; report: (event: string, ...args: unknown[]) => void };
export type Config = {
    initial: Values;
    fields: string[];
    options?: Record<string, string[]>;
    isolated?: boolean;
    help?: string;
};
const content = { children: ["Summary", "Details"] };
const rows = { items: ["People", "Cities", "Empty"] };
export const configs: Record<string, Config> = {
    ...extra,
    Button: {
        initial: { caption: "Save" },
        fields: ["caption", "icon", "style", "size", "rounded", "outlined", "light", "disabled", "isLoading"],
        help: "Set caption or icon. An icon alone needs an accessible name."
    },
    Color: {
        initial: { value: "#007678", preview: "right" },
        fields: ["value", "preview", "size", "rounded", "disabled"],
        options: { preview: ["left", "right"] }
    },
    Dropdown: {
        initial: { items: "People", placeholder: "Choose an item" },
        fields: ["items", "placeholder", "searchable", "deselectable", "disabled"],
        options: rows
    },
    ModalWrapper: {
        isolated: true,
        initial: { children: "Summary", title: "Project" },
        fields: ["title", "children", "showCloseButton", "size"],
        options: content
    },
    SidePanel: {
        isolated: true,
        initial: { children: "Details" },
        fields: ["children", "closeOnOverlayClick"],
        options: content
    },
    DropdownMenu: {
        isolated: true,
        initial: { items: "People" },
        fields: ["items", "disabled"],
        options: { items: ["People", "Cities"] }
    },
    ComplexTable: {
        initial: { items: "People", noItemsCaption: "No records", pageSize: 2 },
        fields: ["items", "pageSize", "noItemsCaption", "loading"],
        options: rows
    },
    Progress: {
        initial: { value: 35 },
        fields: ["value", "indeterminate", "showValue", "animated", "style"],
        help: "Indeterminate mode ignores value."
    }
};

export const invalid = (name: string, values: Values) =>
    name === "Button" &&
    !(typeof values.caption === "string" && values.caption.trim()) &&
    !(typeof values.icon === "string" && values.icon.trim())
        ? "Enter a caption or choose an icon."
        : undefined;
const limits: Record<string, readonly [number, number]> = {
    pageSize: [1, 4],
    length: [2, 8],
    step: [1, 100],
    columns: [1, 6],
    lines: [1, 10],
    rows: [1, 20],
    maxVisible: [1, 3],
    count: [1, 100]
};
export const numericLimits = (key: string): readonly [number, number] =>
    Object.hasOwn(limits, key) ? limits[key] : [0, 100];
export function validNumber(key: string, value: unknown) {
    const [min, max] = numericLimits(key);
    return typeof value === "number" && Number.isInteger(value) && value >= min && value <= max;
}
function owns<K extends string>(data: object, key: K): data is Record<K, unknown> {
    return Object.hasOwn(data, key);
}
/** Accept only settings emitted by the isolated demo editors. */
export function isFrameData(data: unknown): data is { name: string; values: Values } {
    if (
        !data ||
        typeof data !== "object" ||
        !owns(data, "name") ||
        typeof data.name !== "string" ||
        !Object.hasOwn(configs, data.name) ||
        !owns(data, "values") ||
        !data.values ||
        typeof data.values !== "object" ||
        Array.isArray(data.values)
    )
        return false;
    const config = configs[data.name];
    const values = data.values;
    if (!config.isolated || Object.keys(config.initial).some((key) => !Object.hasOwn(values, key)))
        return false;
    return Object.entries(values).every(([key, value]) => {
        if (!config.fields.includes(key)) return false;
        const options = config.options?.[key];
        if (options) return typeof value === "string" && options.includes(value);
        if (key === "size")
            return typeof value === "string" && ["small", "normal", "medium", "large"].includes(value);
        const initial = config.initial[key];
        if (typeof initial === "number") return validNumber(key, value);
        if (typeof initial === "string") return typeof value === "string" && value.length <= frameStringLimit;
        return typeof value === "boolean";
    });
}
