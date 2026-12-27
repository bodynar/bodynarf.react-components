import { extra } from "./extra.ts";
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
    name === "Button" && !String(values.caption ?? "").trim() && !values.icon
        ? "Enter a caption or choose an icon."
        : undefined;
