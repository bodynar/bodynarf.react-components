import data from "../../../generated/api-metadata.json?raw";

export type Property = {
    name: string;
    type: string;
    source: string;
    description: string;
    required: boolean;
    default?: string;
    deprecated?: string;
    event?: string;
    values?: (string | number)[];
    fields?: string[];
    variants?: ({ required: boolean; type: string } | null)[];
};
export type Part = { properties: Property[]; parts: Record<string, Part> };
export type Entry = Part & {
    path: string;
    name: string;
    importPath: string;
    classes?: string[];
    anchors?: Record<string, string>;
};
const metadata: { version: string; components: Entry[] } = JSON.parse(data);
export const { version, components: entries } = metadata;
