// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import type { MultiselectItem } from "../types";
import Multiselect from "./index";

const LABEL = { caption: "Languages" };

const items: Array<MultiselectItem> = [
    { id: "1", value: "alpha", displayValue: "Alpha", selected: false },
    { id: "2", value: "beta", displayValue: "Beta", selected: false },
    { id: "3", value: "gamma", displayValue: "Gamma", selected: false }
];

const trigger = (): HTMLElement => screen.getByRole("button", { name: LABEL.caption });

const option = (name: string): HTMLElement => screen.getByRole("option", { name });

const checkbox = (name: string): HTMLInputElement => screen.getByRole<HTMLInputElement>("checkbox", { name });

afterEach(cleanup);

describe("Multiselect (interaction)", () => {
    it("keeps a compact searchable menu within the viewport and clears its width limit on close", async () => {
        const user = userEvent.setup();
        const { container } = render(<Multiselect compact searchable items={items} label={LABEL} onChange={vi.fn()} />);
        const root = container.querySelector<HTMLElement>(".bbr-multiselect")!;
        vi.spyOn(root, "getBoundingClientRect").mockReturnValue(new DOMRect(16, 0, 120, 40));

        await user.click(trigger());
        const menu = container.querySelector<HTMLElement>(".dropdown-menu")!;
        expect(menu.style.maxWidth).toBe(`${window.innerWidth - 16}px`);
        await user.keyboard("{Escape}");
        expect(menu.style.maxWidth).toBe("");
    });

    it("keeps keyboard focus when the field id changes", async () => {
        const onChange = vi.fn();
        const control = (id: string) => <Multiselect id={id} items={items} label={LABEL} onChange={onChange} />;
        const { rerender } = render(control("old"));
        await userEvent.setup().tab();
        expect(document.activeElement).toBe(trigger());
        rerender(control("new"));
        expect(trigger().id).toBe("new");
        expect(document.activeElement).toBe(trigger());
    });

    it("uses the first item for a repeated id in both the list and keyboard selection", async () => {
        const user = userEvent.setup();
        const onChange = vi.fn();
        const duplicate = { ...items[0]!, displayValue: "Duplicate" };
        render(<Multiselect items={[...items, duplicate]} label={LABEL} onChange={onChange} />);
        await user.tab();
        await user.keyboard("{ArrowDown}");
        expect(screen.getAllByRole("option")).toHaveLength(items.length);
        expect(screen.queryByRole("option", { name: "Duplicate" })).toBeNull();
        await user.keyboard("{Enter}");
        expect(onChange).toHaveBeenCalledExactlyOnceWith(items[0], true);
    });

    it("preserves root classes and ignores clear markers outside the trigger", async () => {
        const onClear = vi.fn();
        render(
            <div data-dropdown-action="clear">
                <Multiselect defaultValue={["1"]} onChange={vi.fn()} items={items} label={LABEL} className="foo bar" onClear={onClear} />
            </div>
        );
        const button = screen.getByRole("button", { name: LABEL.caption });
        expect(button.closest(".foo.bar")).not.toBeNull();
        await userEvent.setup().click(button);
        expect(onClear).not.toHaveBeenCalled();
        expect(button.getAttribute("aria-expanded")).toBe("true");
    });

    it("completes keyboard navigation when the options arrive", async () => {
        const user = userEvent.setup();
        const { rerender } = render(<Multiselect items={[]} label={LABEL} onChange={vi.fn()} />);
        await user.tab();
        await user.keyboard("{ArrowUp}");
        rerender(<Multiselect items={items} label={LABEL} onChange={vi.fn()} />);
        expect(document.activeElement).toBe(option("Gamma"));
    });

    it("discards deferred focus after Escape", async () => {
        const user = userEvent.setup();
        const { rerender } = render(<Multiselect items={[]} label={LABEL} onChange={vi.fn()} />);
        await user.tab();
        await user.keyboard("{ArrowUp}{Escape}");
        expect(document.activeElement).toBe(trigger());
        rerender(<Multiselect items={items} label={LABEL} onChange={vi.fn()} />);
        expect(document.activeElement).toBe(trigger());
        expect(trigger().getAttribute("aria-expanded")).toBe("false");
        await user.click(trigger());
        expect(document.activeElement).toBe(trigger());
    });

    it.each(["{Delete}", "{Backspace}"])("clears the initial selection with %s", async (key) => {
        const user = userEvent.setup();
        const onClear = vi.fn();
        render(<Multiselect items={items} label={LABEL} defaultValue={["2"]} onChange={vi.fn()} onClear={onClear} />);
        await user.tab();
        await user.keyboard(key);
        expect(onClear).toHaveBeenCalledTimes(1);
        await user.click(trigger());
        expect(option("Beta").getAttribute("aria-selected")).toBe("false");
    });

    it("submits each identifier once and marks the listbox as required", async () => {
        const user = userEvent.setup();
        render(
            <form aria-label="Profile">
                <Multiselect required name="language" label={LABEL} items={items} value={["2", "1", "2"]} onChange={vi.fn()} />
            </form>
        );
        expect(new FormData(screen.getByRole<HTMLFormElement>("form")).getAll("language")).toEqual(["2", "1"]);
        await user.click(trigger());
        expect(trigger().hasAttribute("aria-required")).toBe(false);
        expect(screen.getByRole("listbox").getAttribute("aria-required")).toBe("true");
    });

    it("moves focus past the open list with Tab", async () => {
        const user = userEvent.setup();
        render(
            <>
                <Multiselect items={items} label={LABEL} onChange={vi.fn()} />
                <button type="button">After</button>
            </>
        );
        await user.tab();
        await user.keyboard("{ArrowDown}");
        await user.tab();
        expect(document.activeElement).toBe(screen.getByRole("button", { name: "After" }));
        expect(screen.queryByRole("listbox")).toBeNull();
    });

    it.each([
        ["{ArrowDown}", "Alpha"],
        ["{ArrowUp}", "Gamma"]
    ])("focuses an option every time %s opens the list", async (key, name) => {
        const user = userEvent.setup();
        render(<Multiselect label={LABEL} items={items} onChange={vi.fn()} />);
        await user.tab();
        await user.keyboard(key);
        expect(document.activeElement).toBe(option(name));
        await user.keyboard("{Escape}");
        expect(document.activeElement).toBe(trigger());
        await user.keyboard(key);
        expect(document.activeElement).toBe(option(name));
    });

    it("references an existing listbox only while open, even with no items", async () => {
        const user = userEvent.setup();
        render(<Multiselect label={LABEL} items={[]} onChange={vi.fn()} />);
        expect(trigger().hasAttribute("aria-controls")).toBe(false);
        await user.click(trigger());
        expect(screen.getByRole("listbox").id).toBe(trigger().getAttribute("aria-controls"));
        expect(screen.queryByRole("option")).toBeNull();
        expect(screen.getByRole("listbox").id).not.toBe("");
        await user.click(trigger());
        expect(trigger().hasAttribute("aria-controls")).toBe(false);
    });

    it("keeps the focus on the checkbox that is toggled from the keyboard, and the list stays open", async () => {
        const user = userEvent.setup();
        const onChange = vi.fn<(item: MultiselectItem, selected: boolean) => void>();
        render(<Multiselect label={LABEL} items={items} onChange={onChange} />);

        await user.click(trigger());
        expect(trigger().getAttribute("aria-expanded")).toBe("true");

        // The checkbox is clicked with the mouse and so takes the focus; the option around it is the Tab stop, not the checkbox
        await user.click(checkbox("Beta"));

        expect(document.activeElement).toBe(checkbox("Beta"));
        expect(option("Beta").getAttribute("aria-selected")).toBe("true");
        expect(onChange).toHaveBeenLastCalledWith(items[1], true);

        await user.keyboard(" ");

        expect(checkbox("Beta").checked).toBe(false);
        expect(option("Beta").getAttribute("aria-selected")).toBe("false");
        expect(document.activeElement).toBe(checkbox("Beta"));
        expect(onChange).toHaveBeenLastCalledWith(items[1], false);

        await user.keyboard(" ");

        expect(checkbox("Beta").checked).toBe(true);
        expect(document.activeElement).toBe(checkbox("Beta"));
        expect(trigger().getAttribute("aria-expanded")).toBe("true");
    });

    it("toggles the focused option with Space and Enter; Escape closes the list and returns the focus to the trigger", async () => {
        const user = userEvent.setup();
        const onChange = vi.fn<(item: MultiselectItem, selected: boolean) => void>();
        render(<Multiselect label={LABEL} items={items} onChange={onChange} />);

        await user.tab();
        expect(document.activeElement).toBe(trigger());

        // The option is the Tab stop of the keyboard: its checkbox is left out of the Tab order
        await user.keyboard("{ArrowDown}");

        expect(trigger().getAttribute("aria-expanded")).toBe("true");
        expect(document.activeElement).toBe(option("Alpha"));
        expect(checkbox("Alpha").tabIndex).toBe(-1);

        await user.keyboard(" ");

        expect(option("Alpha").getAttribute("aria-selected")).toBe("true");
        expect(document.activeElement).toBe(option("Alpha"));

        await user.keyboard("{ArrowDown}{Enter}");

        expect(document.activeElement).toBe(option("Beta"));
        expect(option("Beta").getAttribute("aria-selected")).toBe("true");
        expect(onChange).toHaveBeenCalledTimes(2);
        expect(trigger().getAttribute("aria-expanded")).toBe("true");

        await user.keyboard("{Escape}");

        expect(trigger().getAttribute("aria-expanded")).toBe("false");
        expect(document.activeElement).toBe(trigger());
    });

    it("keeps the selection order, skips missing chips and uses the first match for duplicate ids", () => {
        const duplicate = { ...items[0]!, displayValue: "Duplicate" };
        render(
            <Multiselect
                onChange={vi.fn()}
                items={[...items, duplicate]}
                value={["2", "missing", "1"]}
                resultDisplayConfig={{ position: "label" }}
            />
        );
        expect(screen.getAllByText(/^(Alpha|Beta|Duplicate|missing)$/).map((chip) => chip.textContent)).toEqual(["Beta", "Alpha"]);
    });

    it("clears the selection from the trigger icon without opening the list", async () => {
        const user = userEvent.setup();
        const onClear = vi.fn();
        render(
            <Multiselect items={items.map((item) => ({ ...item, selected: true }))} label={LABEL} onClear={onClear} onChange={vi.fn()} />
        );
        const clear = trigger().querySelector('[data-dropdown-action="clear"]');
        if (!clear) {
            throw new Error("Expected the selected multiselect trigger to contain a clear action");
        }
        const child = clear.appendChild(document.createElement("span"));
        await user.click(child);
        expect(onClear).toHaveBeenCalledTimes(1);
        expect(trigger().getAttribute("aria-expanded")).toBe("false");
        expect(trigger().querySelector('[data-dropdown-action="clear"]')).toBeNull();
    });

    it.each(["label", "belowLabel"] as const)("disables custom chip actions in the %s position", async (position) => {
        const user = userEvent.setup();
        const onClick = vi.fn();
        const onChange = vi.fn();
        const control = (disabled: boolean) => (
            <Multiselect items={items} value={["1"]} disabled={disabled} onChange={onChange} resultDisplayConfig={{ position, onClick }} />
        );
        const { rerender } = render(control(false));

        await user.click(screen.getByRole("button", { name: "Alpha" }));
        expect(onClick).toHaveBeenCalledTimes(1);

        rerender(control(true));
        expect(screen.queryByRole("button", { name: "Alpha" })).toBeNull();
        await user.click(screen.getByText("Alpha"));
        expect(onChange).not.toHaveBeenCalled();
        expect(screen.queryByRole("listbox")).toBeNull();
        expect(onClick).toHaveBeenCalledTimes(1);
    });
});
