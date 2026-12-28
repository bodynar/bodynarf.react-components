import { loadCatalog, CatalogError } from "./load-catalog.mjs";
import { validateProps } from "./validate-props.mjs";
import { encode, scenario as initial, presets, isAllowed } from "../src/shared/components/docPage/sharing.ts";
import { configs, invalid } from "../src/shared/components/docPage/configs.ts";
import { generateTsx } from "../src/shared/components/docPage/generate.ts";
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

/** Resolve sandbox controls. The component template supplies data sets, children and handlers. */
export function preview(
    { version, exportName, scenario = "default", values = {} },
    base = "/bodynarf.react-components/"
) {
    const entry = loadCatalog(version).entries.find((e) => e.exportName === exportName && e.kind === "component");
    if (!entry?.path || !Object.hasOwn(configs, exportName)) throw new CatalogError("No Sandbox for this export");
    if (scenario !== "default" && !Object.hasOwn(presets[exportName] ?? {}, scenario))
        throw new CatalogError("Unknown scenario");
    if (!values || typeof values !== "object" || Array.isArray(values))
        throw new CatalogError("Expected a property object");
    for (const [key, value] of Object.entries(values)) {
        if (!isAllowed(entry, key, value))
            throw new CatalogError("Settings cannot be shared. Check property names and allowed values.");
    }
    const settings = { ...initial(exportName, scenario), ...values };
    const issue = invalid(exportName, settings);
    if (issue) throw new CatalogError(issue);
    const props = Object.fromEntries(
        Object.entries(settings).filter(([key]) => entry.properties.some((p) => p.name === key))
    );
    if (exportName === "Button" && props.icon) props.icon = { name: props.icon };
    const result = validateProps(version, exportName, props);
    // Templates provide required data and handlers that are not editable as props.
    const errors = result.errors.filter(({ path }) => {
        const field = /^props\.([^.]+)/.exec(path)?.[1];
        return !field || Object.hasOwn(props, field);
    });
    if (errors.length) throw new CatalogError("Invalid properties. Run validate_props for details.");
    const { href, omitted } = encode(entry, version, scenario, settings);
    if (omitted.length) throw new CatalogError("Unsupported settings");
    const file = "src/shared/components/docPage/examples/" + exportName + ".tsx";
    const tsx = generateTsx(readFileSync(new URL("../" + file, import.meta.url), "utf8"), settings);
    return { url: base + href, settings, tsx, unchecked: result.unchecked };
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
    console.log(JSON.stringify(preview(JSON.parse(process.argv[2])), null, 2));
}
