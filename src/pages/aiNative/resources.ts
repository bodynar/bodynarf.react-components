import { useEffect, useState, useMemo } from "react";
import type { CatalogEntry } from "../../shared/validate";
import { version } from "@app/sharedComponents/docPage/metadata";

export const base = import.meta.env.BASE_URL;
export const library = base + "ai/" + version + "/";
export const absolute = (url: string) => new URL(url, window.location.href).href;

type State<T> = { url: string; data?: T; error?: string };

export function useResource<T>(url: string, parse: (text: string) => T) {
    const [attempt, setAttempt] = useState(0);
    const [state, setState] = useState<State<string>>({ url });
    useEffect(() => {
        const controller = new AbortController();
        const { signal } = controller;
        let active = true;
        const timer = window.setTimeout(() => controller.abort(), 15000);
        fetch(url, { signal })
            .then(async (response) => {
                if (!response.ok || response.headers.get("content-type")?.toLowerCase().includes("text/html"))
                    throw Error("File not found");
                const data = await response.text();
                if (!data.trim() || /^\s*<(?:!doctype html|html)\b/i.test(data)) throw Error("Invalid file");
                if (active) setState({ url, data });
            })
            .catch(() => {
                if (active)
                    setState({
                        url,
                        error: "Could not load this file. Check your connection or rebuild the documentation."
                    });
            })
            .finally(() => window.clearTimeout(timer));
        return () => {
            active = false;
            window.clearTimeout(timer);
            controller.abort();
        };
    }, [url, attempt]);
    const current = useMemo<State<T>>(() => {
        if (state.url !== url || state.data === undefined)
            return { url, error: state.url === url ? state.error : undefined };
        try {
            const data = parse(state.data);
            if (data !== undefined) return { url, data };
        } catch {
            /* Present invalid resources with the same retry control. */
        }
        return { url, error: "Invalid documentation file. Rebuild the documentation and try again." };
    }, [url, state, parse]);
    const retry = () => {
        setState({ url });
        setAttempt((n) => n + 1);
    };
    return { ...current, retry };
}

const literals = (items: unknown) =>
    Array.isArray(items) &&
    items.every(
        (value) =>
            typeof value === "string" || typeof value === "number" || typeof value === "boolean" || value === null
    );
export const decodeCatalog = (text: string): CatalogEntry[] => {
    const catalog = JSON.parse(text);
    if (catalog?.version !== version || catalog.schema !== 1 || !Array.isArray(catalog.entries))
        throw Error("Unsupported catalog");
    const entries: CatalogEntry[] = catalog.entries;
    if (
        !entries.some((entry) => entry?.kind === "component") ||
        !entries.every(
            (entry) =>
                entry &&
                typeof entry.name === "string" &&
                typeof entry.id === "string" &&
                /^[a-z0-9_-]+$/i.test(entry.id) &&
                (entry.kind !== "component" ||
                    (entry.exportName === entry.name && Array.isArray(entry.properties)))
        )
    )
        throw Error("Invalid catalog entries");
    const ids = new Set<string>();
    for (const entry of entries) {
        if (
            !entry.name.trim() ||
            ids.has(entry.id) ||
            !["component", "hook", "stylesheet"].includes(entry.kind) ||
            (entry.path != null && !/^\/(components|controls)\/[\w-]+$/.test(entry.path))
        )
            throw Error("Invalid entry");
        ids.add(entry.id);
        if (entry.kind !== "component") continue;
        if (
            !entry.properties?.every(
                (p) =>
                    p &&
                    typeof p.name === "string" &&
                    typeof p.type === "string" &&
                    typeof p.required === "boolean" &&
                    Array.isArray(p.conditions) &&
                    p.conditions.every((c) => typeof c === "string") &&
                    (p.values == null || literals(p.values)) &&
                    (p.variants == null ||
                        (Array.isArray(p.variants) &&
                            p.variants.every(
                                (v) =>
                                    v === null ||
                                    (typeof v?.type === "string" &&
                                        typeof v.required === "boolean" &&
                                        (v.literals == null || literals(v.literals)))
                            )))
            )
        )
            throw Error("Malformed property metadata");
    }
    return entries;
};
export const referencePath = (entry: CatalogEntry) =>
    library + (entry.kind === "hook" ? "hooks/" : "components/") + entry.id + ".md";
