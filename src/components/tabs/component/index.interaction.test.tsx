// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import Tabs from "../index";
import { type TabItem } from "../types";

const items: Array<TabItem> = [
    { id: "general", caption: "General" },
    { id: "security", caption: "Security" },
    { id: "billing", caption: "Billing" }
];

const tab = (name: string): HTMLElement => screen.getByRole("tab", { name });

/** `aria-selected` of every tab, in the order of the list */
const selection = (): Array<string | null> => screen.getAllByRole("tab").map((element) => element.getAttribute("aria-selected"));

/** `tabIndex` of every tab, in the order of the list */
const tabStops = (): Array<number> => screen.getAllByRole("tab").map((element) => element.tabIndex);

/** The second tab is active by default; the "After" field follows the list in the Tab order */
const page = (onActiveItemChange: (item: TabItem) => void = vi.fn()): React.JSX.Element => (
    <>
        <Tabs items={items} defaultActive={items[1]} onActiveItemChange={onActiveItemChange} />

        <input aria-label="After" />
    </>
);

afterEach(cleanup);

describe("Tabs (interaction)", () => {
    it("renders the list with the tablist role and the tabs with the tab role, aria-selected marks the active one", () => {
        render(page());

        const list = screen.getByRole("tablist");

        expect(
            within(list)
                .getAllByRole("tab")
                .map((element) => element.textContent)
        ).toEqual(["General", "Security", "Billing"]);
        expect(selection()).toEqual(["false", "true", "false"]);
    });

    it("keeps the Tab stop on the active tab alone: the other tabs are skipped and the next Tab leaves the list", async () => {
        const user = userEvent.setup();

        render(page());

        expect(tabStops()).toEqual([-1, 0, -1]);

        await user.tab();

        expect(document.activeElement).toBe(tab("Security"));

        await user.tab();

        expect(document.activeElement).toBe(screen.getByRole("textbox", { name: "After" }));
    });

    it("moves the focus to the next tab with ArrowRight and activates it; ArrowLeft activates the previous one", async () => {
        const onActiveItemChange = vi.fn<(item: TabItem) => void>();
        const user = userEvent.setup();

        render(page(onActiveItemChange));

        await user.tab();
        await user.keyboard("{ArrowRight}");

        expect(document.activeElement).toBe(tab("Billing"));
        expect(selection()).toEqual(["false", "false", "true"]);
        expect(tabStops()).toEqual([-1, -1, 0]);
        expect(onActiveItemChange).toHaveBeenCalledExactlyOnceWith(items[2]);

        await user.keyboard("{ArrowLeft}");

        expect(document.activeElement).toBe(tab("Security"));
        expect(selection()).toEqual(["false", "true", "false"]);
        expect(onActiveItemChange).toHaveBeenLastCalledWith(items[1]);
    });

    it("activates the last tab with End and the first one with Home", async () => {
        const user = userEvent.setup();

        render(page());

        await user.tab();
        await user.keyboard("{End}");

        expect(document.activeElement).toBe(tab("Billing"));
        expect(selection()).toEqual(["false", "false", "true"]);

        await user.keyboard("{Home}");

        expect(document.activeElement).toBe(tab("General"));
        expect(selection()).toEqual(["true", "false", "false"]);
    });

    it("keeps the focus on the edge tab when an arrow points beyond the list, and reports nothing for it", async () => {
        const onActiveItemChange = vi.fn<(item: TabItem) => void>();
        const user = userEvent.setup();

        render(page(onActiveItemChange));

        await user.tab();
        await user.keyboard("{ArrowLeft}{ArrowLeft}");

        expect(document.activeElement).toBe(tab("General"));
        expect(selection()).toEqual(["true", "false", "false"]);

        await user.keyboard("{ArrowRight}{ArrowRight}{ArrowRight}");

        expect(document.activeElement).toBe(tab("Billing"));
        expect(selection()).toEqual(["false", "false", "true"]);
        expect(onActiveItemChange).toHaveBeenCalledTimes(3);
        expect(onActiveItemChange.mock.calls.map(([item]) => item.id)).toEqual(["general", "security", "billing"]);
    });

    it("activates a clicked tab and reports it once", async () => {
        const onActiveItemChange = vi.fn<(item: TabItem) => void>();
        const user = userEvent.setup();

        render(page(onActiveItemChange));

        await user.click(tab("Billing"));

        expect(selection()).toEqual(["false", "false", "true"]);
        expect(onActiveItemChange).toHaveBeenCalledExactlyOnceWith(items[2]);
    });

    it("reports a request once, allows a retry after rejection and ignores a confirmed request", async () => {
        const user = userEvent.setup();
        const change = vi.fn();
        const { rerender } = render(<Tabs items={items} activeId="general" onActiveItemChange={change} />);
        rerender(<Tabs items={[...items]} activeId="general" onActiveItemChange={change} />);
        expect(change).not.toHaveBeenCalled();

        await user.click(tab("Security"));
        expect(selection()).toEqual(["true", "false", "false"]);
        expect(change).toHaveBeenCalledTimes(1);
        await user.click(tab("Security"));
        rerender(<Tabs items={items} activeId="security" onActiveItemChange={change} />);
        expect(change).toHaveBeenCalledTimes(2);
        expect(selection()).toEqual(["false", "true", "false"]);
        rerender(<Tabs items={items} activeId="billing" onActiveItemChange={change} />);
        expect(change).toHaveBeenCalledTimes(3);
        expect(change).toHaveBeenLastCalledWith(items[2]);
    });

    it("reports arrivals and a fallback after the active item is removed", () => {
        const change = vi.fn();
        const { rerender } = render(<Tabs items={[]} onActiveItemChange={change} />);
        rerender(<Tabs items={items} onActiveItemChange={change} />);
        expect(change).toHaveBeenCalledExactlyOnceWith(items[0]);
        rerender(<Tabs items={items.slice(1)} onActiveItemChange={change} />);
        expect(change).toHaveBeenLastCalledWith(items[1]);
        expect(change).toHaveBeenCalledTimes(2);
    });
});
