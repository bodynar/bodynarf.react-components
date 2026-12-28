// @vitest-environment jsdom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { HashRouter } from "react-router";
import { expect, test, onTestFinished } from "vitest";
import DocumentTabs from "./tabs";

test("hash links, keyboard, history, anchors and partial rollout", async () => {
    Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
    const target = document.createElement("main");
    document.body.append(target);
    const root = createRoot(target);
    onTestFinished(async () => {
        await act(() => root.unmount());
        target.remove();
        Reflect.deleteProperty(globalThis, "IS_REACT_ACT_ENVIRONMENT");
    });
    const mount = async (path: string, both = true) => {
        window.history.replaceState(null, "", "#/components/button" + path);
        await act(() =>
            root.render(
                <HashRouter key={path}>
                    <DocumentTabs
                        documentation="Result / Code"
                        api="Properties"
                        sandbox={both ? "Preview" : null}
                    />
                </HashRouter>
            )
        );
    };
    const content = () => target.querySelector("[role=tabpanel]:not([hidden])")?.textContent;
    await mount("?tab=api");
    expect(content()).toBe("Properties");
    const active = target.querySelector("[role=tab][aria-selected=true]");
    expect(active?.getAttribute("tabindex")).toBe("0");
    expect(target.querySelectorAll('[role=tab][tabindex="-1"]')).toHaveLength(2);
    expect(
        document.getElementById(active?.getAttribute("aria-controls") ?? "")?.getAttribute("aria-labelledby")
    ).toBe(active?.id);
    await act(() => {
        target
            .querySelector("[aria-selected=true]")
            ?.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
    });
    expect(location.hash).toBe("#/components/button?tab=sandbox");
    expect(document.activeElement?.textContent).toBe("Sandbox");
    expect(content()).toBe("Preview");
    for (const [direction, expected] of [
        ["back", "Properties"],
        ["forward", "Preview"]
    ] as const) {
        await act(
            () =>
                new Promise<void>((resolve) => {
                    window.addEventListener("popstate", () => resolve(), { once: true });
                    history[direction]();
                })
        );
        expect(content()).toBe(expected);
    }
    await mount("?tab=sandbox");
    expect(content()).toBe("Preview");
    for (const path of ["#minimal-use", "?tab=bad", "?tab=sandbox"]) {
        await mount(path, false);
        expect(content()).toBe("Result / Code");
        expect(target.querySelectorAll("[role=tab]")).toHaveLength(2);
    }
});
