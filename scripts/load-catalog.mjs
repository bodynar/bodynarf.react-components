import { readFileSync, readdirSync, existsSync } from "node:fs";

export function loadCatalog(version, dir = "public/ai") {
    const available = readdirSync(dir).filter((id) => existsSync(dir + "/" + id + "/catalog.json"));
    if (!available.includes(version))
        throw Error("Unknown version " + version + ". Available: " + available.join(", "));
    const catalog = JSON.parse(readFileSync(dir + "/" + version + "/catalog.json", "utf8"));
    if (catalog.version !== version) throw Error("Catalog version mismatch: " + version);
    return catalog;
}
