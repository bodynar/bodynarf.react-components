import { lazy, Suspense, useLayoutEffect, useState, type ComponentType } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/manrope";
import "bulma/css/bulma.min.css";
import "bootstrap-icons/font/bootstrap-icons.css";
import "./shared/styles/tokens.scss";
import Demo from "./shared/components/docPage/demo";
import { isFrameData, type Values } from "./shared/components/docPage/configs";

export const Frame = () => {
    const [data, setData] = useState<{ name: string; values: Values }>();
    useLayoutEffect(() => {
        const receive = (event: MessageEvent) => {
            if (event.source === parent && event.origin === location.origin && isFrameData(event.data)) {
                setData(event.data);
            }
        };
        window.addEventListener("message", receive);
        if (parent !== window) parent.postMessage({ ready: true }, location.origin);
        return () => window.removeEventListener("message", receive);
    }, []);
    return data ? (
        <Demo
            name={data.name}
            values={data.values}
            report={(event, ...args) => {
                try {
                    parent.postMessage({ event, args }, location.origin);
                } catch (error) {
                    if (!(error instanceof DOMException) || error.name !== "DataCloneError") throw error;
                    parent.postMessage({ event, unavailable: true }, location.origin);
                }
            }}
        />
    ) : null;
};
// Use bundled modules only. Never execute the TSX displayed by the documentation viewer.
const patterns = import.meta.glob<{ default: ComponentType }>("../patterns/*.tsx");
const id = new URLSearchParams(location.search).get("pattern");
const load = id && /^[a-z][a-z0-9-]*$/.test(id) ? patterns["../patterns/" + id + ".tsx"] : undefined;
const Pattern = load
    ? lazy(() =>
          load().catch(() => ({
              default: () => <p role="alert">Could not load this example. Reset to retry.</p>
          }))
      )
    : null;
const root = document.getElementById("preview");
if (!root) throw Error("Missing preview root");
createRoot(root).render(
    id === null ? (
        <Frame />
    ) : Pattern ? (
        <Suspense fallback={<p role="status">Loading example…</p>}>
            <div style={{ width: "100%", minWidth: 0 }}>
                <Pattern />
            </div>
        </Suspense>
    ) : (
        <p>Unknown example</p>
    )
);
