import { useEffect, useState } from "react";
import type { CatalogEntry } from "../../shared/validate";
import { version } from "@app/sharedComponents/docPage/metadata";

export const base = import.meta.env.BASE_URL;
export const library = base + "ai/" + version + "/";
export const absolute = (url: string) => new URL(url, window.location.href).href;

type State<T> = { url: string; data?: T; error?: string };

export function useResource<T>(url: string, parse: (text: string) => T) {
    const [attempt, setAttempt] = useState(0);
    const [state, setState] = useState<State<T>>({ url });
    useEffect(() => {
        const controller = new AbortController();
        const { signal } = controller;
        fetch(url, { signal })
            .then(async (response) => {
                if (!response.ok || response.headers.get("content-type")?.includes("text/html"))
                    throw Error("File not found");
                const data = parse(await response.text());
                if (!signal.aborted) setState({ url, data });
            })
            .catch(() => {
                if (!signal.aborted)
                    setState({
                        url,
                        error: "Could not load this file. Check your connection or rebuild the documentation."
                    });
            });
        return () => controller.abort();
    }, [url, attempt, parse]);
    const retry = () => {
        setState({ url });
        setAttempt((n) => n + 1);
    };
    return { ...(state.url === url ? state : { url }), retry };
}

export const decodeCatalog = (text: string): CatalogEntry[] => {
    const catalog = JSON.parse(text);
    if (catalog.version !== version || catalog.schema !== 1 || !Array.isArray(catalog.entries))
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
    return entries;
};
export const referencePath = (entry: CatalogEntry) =>
    library + (entry.kind === "hook" ? "hooks/" : "components/") + entry.id + ".md";
