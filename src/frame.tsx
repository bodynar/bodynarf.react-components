import { lazy, Suspense, useLayoutEffect, useState, type ComponentType } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/manrope";
import "bulma/css/bulma.min.css";
import "bootstrap-icons/font/bootstrap-icons.css";
import "./shared/styles/tokens.scss";
import Demo from "./shared/components/docPage/demo";
import { configs, type Values } from "./shared/components/docPage/configs";

export const Frame = () => {
    const [data, setData] = useState<{ name: string; values: Values }>();
    useLayoutEffect(() => {
        const receive = (event: MessageEvent) => {
            if (
                event.source === parent &&
                event.origin === location.origin &&
                configs[event.data?.name]?.isolated
            ) {
                setData(event.data);
            }
        };
        window.addEventListener("message", receive);
        return () => window.removeEventListener("message", receive);
    }, []);
    return data ? (
        <Demo
            name={data.name}
            values={data.values}
            report={(event, ...args) => parent.postMessage({ event, args }, location.origin)}
        />
    ) : null;
};
// Use bundled modules only. Never execute the TSX displayed by the documentation viewer.
const patterns = import.meta.glob<{ default: ComponentType }>("../patterns/*.tsx");
const id = new URLSearchParams(location.search).get("pattern");
const load = patterns["../patterns/" + id + ".tsx"];
const Pattern = load ? lazy(load) : null;
createRoot(document.getElementById("preview") as HTMLElement).render(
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
