// @vitest-environment jsdom
import { renderToString } from "react-dom/server";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";

import DataList from "@bbr/components/dataList";
import Tag from "@bbr/components/tag";

import Stat from "./index";

afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
});

it("hydrates and changes the local theme without replacing the label or the text status", () => {
    const summary = (theme?: string) => (
        <section data-bbr-theme={theme}>
            <Stat value={9} label="Published courses" />
            <DataList>
                <DataList.Item>
                    <DataList.Label>Status</DataList.Label>
                    <DataList.Value>
                        <Tag content="Published" iconLeft={{ name: "circle-fill" }} />
                    </DataList.Value>
                </DataList.Item>
            </DataList>
        </section>
    );
    const container = document.body.appendChild(document.createElement("div"));
    container.innerHTML = renderToString(summary("light"));
    const label = screen.getByRole("term");
    const status = screen.getByText("Published");
    const errors = vi.spyOn(console, "error");
    const warnings = vi.spyOn(console, "warn");
    const { rerender } = render(summary("light"), { container, hydrate: true });
    expect(errors).not.toHaveBeenCalled();
    expect(warnings).not.toHaveBeenCalled();
    expect(container.firstElementChild?.getAttribute("data-bbr-theme")).toBe("light");
    for (const mode of ["light", "dark", undefined]) {
        rerender(summary(mode));
        expect(container.firstElementChild?.getAttribute("data-bbr-theme")).toBe(mode ?? null);
        expect(screen.getByRole("term")).toBe(label);
        expect(screen.getByText("Published")).toBe(status);
        expect(screen.getByRole("definition").textContent).toBe("Published");
        expect(status.querySelector("i")?.getAttribute("aria-hidden")).toBe("true");
        expect(screen.getByText("Published courses")).toBeTruthy();
    }
});
