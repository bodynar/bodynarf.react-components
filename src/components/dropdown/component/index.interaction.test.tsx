// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import type { SelectableItem } from "../types";
import Dropdown from "./index";

const LABEL = { caption: "Language" };

const items: Array<SelectableItem> = [
    { id: "1", value: "alpha", displayValue: "Alpha" },
    { id: "2", value: "beta", displayValue: "Beta" },
    { id: "3", value: "gamma", displayValue: "Gamma" }
];

const field = (): HTMLInputElement => screen.getByRole<HTMLInputElement>("combobox", { name: LABEL.caption });

const optionNames = (): Array<string | null> => screen.getAllByRole("option").map((option) => option.textContent);

/** Opens the list and replaces the text of the field with the typed one in one edit, as a user does instead of appending */
const openAndType = async (user: ReturnType<typeof userEvent.setup>, text: string): Promise<void> => {
    await user.click(field());
    await user.keyboard("{Control>}a{/Control}");
    await user.keyboard(text);
};

afterEach(cleanup);

describe("Dropdown (interaction)", () => {
    it("fits the compact menu on either side of the trigger and releases the limit in regular mode", async () => {
        const control = (compact: boolean) => <Dropdown compact={compact} items={items} label={LABEL} onSelect={vi.fn()} />;
        const { container, rerender } = render(control(true));
        const root = container.querySelector<HTMLElement>(".bbr-dropdown")!;
        const menu = container.querySelector<HTMLElement>(".dropdown-menu")!;
        const bounds = vi.spyOn(root, "getBoundingClientRect").mockReturnValue(new DOMRect(16, 0, 120, 40));
        vi.spyOn(menu, "offsetWidth", "get").mockReturnValue(666);
        await userEvent.setup().click(screen.getByRole("button", { name: LABEL.caption }));
        expect(menu.style.maxWidth).toBe(`${window.innerWidth - 16}px`);

        bounds.mockReturnValue(new DOMRect(window.innerWidth - 136, 0, 120, 40));
        window.dispatchEvent(new Event("resize"));
        expect(menu.style.right).toBe("0px");
        expect(menu.style.left).toBe("auto");
        rerender(control(false));
        expect(menu.style.maxWidth).toBe("");
        expect(menu.style.right).toBe("");
        expect(menu.style.left).toBe("");
    });

    it("distinguishes an empty list from an unmatched query and honors the outside click setting", async () => {
        const user = userEvent.setup();
        const control = (options: SelectableItem[]) => (
            <Dropdown
                searchable
                label={LABEL}
                items={options}
                noDataText="Empty list"
                hideOnOuterClick={false}
                noDataByQuery="No matches"
            />
        );
        const { rerender } = render(control([]));
        await user.click(field());
        expect(screen.getByText("Empty list")).toBeTruthy();
        rerender(control(items));
        await user.keyboard("z");
        await user.click(document.body);
        expect(screen.getByText("No matches")).toBeTruthy();
        expect(field().getAttribute("aria-expanded")).toBe("true");
    });

    it("hides closed options and searches on typing after Tab", async () => {
        const user = userEvent.setup();
        render(<Dropdown searchable label={LABEL} items={items} />);
        expect(screen.queryByRole("option")).toBeNull();
        await user.tab();
        await user.keyboard("Ga");
        expect(optionNames()).toEqual(["Gamma"]);
        await user.keyboard("{Escape}");
        expect(field().value).toBe("Ga");
        expect(screen.queryByRole("option")).toBeNull();
    });

    it("resumes typing in the search field from a focused option", async () => {
        const user = userEvent.setup();
        render(<Dropdown searchable label={LABEL} items={items} />);
        await user.tab();
        await user.keyboard("{ArrowDown}");
        expect(document.activeElement).toBe(screen.getByRole("option", { name: "Alpha" }));
        await user.keyboard("Ga");
        expect(document.activeElement).toBe(field());
        expect(field().value).toBe("Ga");
        expect(optionNames()).toEqual(["Gamma"]);
    });

    it.each(["Delete", "Backspace"])("clears a deselectable button with %s", async (key) => {
        const user = userEvent.setup();
        const onSelect = vi.fn();
        render(<Dropdown deselectable items={items} label={LABEL} defaultValue={items[0]} onSelect={onSelect} />);
        await user.tab();
        await user.keyboard("{" + key + "}");
        expect(onSelect).toHaveBeenCalledExactlyOnceWith(undefined);
    });

    it("keeps keyboard focus when the field id changes", async () => {
        const control = (id: string) => <Dropdown searchable id={id} items={items} label={LABEL} />;
        const { rerender } = render(control("old"));
        await userEvent.setup().tab();
        expect(document.activeElement).toBe(field());
        rerender(control("new"));
        expect(field().id).toBe("new");
        expect(document.activeElement).toBe(field());
    });

    it("preserves root classes and ignores clear markers outside the trigger", async () => {
        const onSelect = vi.fn();
        render(
            <div data-dropdown-action="clear">
                <Dropdown defaultValue={items[0]} items={items} label={LABEL} className="foo bar" onSelect={onSelect} />
            </div>
        );
        const button = screen.getByRole("button", { name: LABEL.caption });
        expect(button.closest(".foo.bar")).not.toBeNull();
        await userEvent.setup().click(button);
        expect(onSelect).not.toHaveBeenCalled();
        expect(button.getAttribute("aria-expanded")).toBe("true");
    });

    it("moves past the trigger and options when tabbing out of a focused option", async () => {
        const user = userEvent.setup();
        render(
            <>
                <Dropdown label={LABEL} items={items} />
                <button type="button">After</button>
            </>
        );
        await user.tab();
        await user.keyboard("{ArrowDown}");
        expect(document.activeElement).toBe(screen.getByRole("option", { name: "Alpha" }));
        await user.tab();
        expect(document.activeElement).toBe(screen.getByRole("button", { name: "After" }));
    });

    it("discards the query on selection and keeps a disabled search wrapper closed", async () => {
        const user = userEvent.setup();
        const control = (disabled: boolean) => <Dropdown searchable label={LABEL} items={items} disabled={disabled} />;
        const { container, rerender } = render(control(false));
        await openAndType(user, "Ga");
        await user.click(screen.getByRole("option", { name: "Gamma" }));
        expect(field().value).toBe("Gamma");
        rerender(control(true));
        const toggle = container.querySelector('[data-dropdown-action="toggle"]');
        if (!toggle) throw new Error("Missing toggle");
        await user.click(toggle);
        expect(field().getAttribute("aria-expanded")).toBe("false");
    });

    it("submits one field with the selected code or the visible search text", async () => {
        const user = userEvent.setup();
        const form = (searchable: boolean, disabled = false) => (
            <form aria-label="Profile">
                <Dropdown name="language" label={LABEL} items={items} value={items[1]} searchable={searchable} disabled={disabled} />
            </form>
        );
        const { rerender } = render(form(false));
        const submitted = () => new FormData(screen.getByRole<HTMLFormElement>("form")).getAll("language");

        expect(submitted()).toEqual(["beta"]);
        rerender(form(true));
        expect(submitted()).toEqual(["Beta"]);
        await openAndType(user, "Ga");
        expect(submitted()).toEqual(["Ga"]);
        await user.keyboard("{Escape}");
        expect(submitted()).toEqual(["Beta"]);
        rerender(form(true, true));
        expect(submitted()).toEqual([]);
    });

    it("keeps the selected item while the user types, and the list follows the text", async () => {
        const user = userEvent.setup();
        const onSelect = vi.fn();
        render(<Dropdown searchable label={LABEL} items={items} defaultValue={items[1]} onSelect={onSelect} />);

        expect(field().value).toBe("Beta");

        await openAndType(user, "a");

        expect(field().value).toBe("a");
        expect(field().getAttribute("aria-expanded")).toBe("true");
        expect(optionNames()).toEqual(["Alpha", "Beta", "Gamma"]);
        expect(onSelect).not.toHaveBeenCalled();

        await user.keyboard("m");

        expect(field().value).toBe("am");
        expect(optionNames()).toEqual(["Gamma"]);
        expect(onSelect).not.toHaveBeenCalled();
    });

    it("shows the caption of the selected item again when the list closes without a choice", async () => {
        const user = userEvent.setup();
        const onSelect = vi.fn();
        render(<Dropdown searchable label={LABEL} items={items} defaultValue={items[1]} onSelect={onSelect} />);

        await openAndType(user, "Ga");
        expect(field().value).toBe("Ga");

        await user.keyboard("{Escape}");

        expect(field().getAttribute("aria-expanded")).toBe("false");
        expect(field().value).toBe("Beta");
        expect(document.activeElement).toBe(field());
        expect(onSelect).not.toHaveBeenCalled();
    });

    it("reports a controlled selection and waits for the parent to apply it", async () => {
        const user = userEvent.setup();
        const onSelect = vi.fn();
        const control = (value: SelectableItem) => <Dropdown searchable label={LABEL} items={items} value={value} onSelect={onSelect} />;
        const { rerender } = render(control(items[0]!));
        await user.click(field());
        await user.click(screen.getByRole("option", { name: "Beta" }));
        expect(onSelect).toHaveBeenCalledExactlyOnceWith(items[1]);
        expect(field().value).toBe("Alpha");
        rerender(control(items[1]!));
        expect(field().value).toBe("Beta");
    });

    it("drops the selection when the search is emptied", async () => {
        const user = userEvent.setup();
        const onSelect = vi.fn();
        render(<Dropdown searchable label={LABEL} items={items} defaultValue={items[1]} onSelect={onSelect} />);

        await user.click(field());
        await user.clear(field());

        expect(onSelect).toHaveBeenCalledExactlyOnceWith(undefined);
        expect(field().value).toBe("");
        expect(optionNames()).toEqual(["Alpha", "Beta", "Gamma"]);
    });

    it("takes the first match with Enter while the list is open and closes it", async () => {
        const user = userEvent.setup();
        const onSelect = vi.fn();
        render(<Dropdown searchable label={LABEL} items={items} onSelect={onSelect} />);

        await openAndType(user, "Ga");
        await user.keyboard("{Enter}");

        expect(onSelect).toHaveBeenCalledExactlyOnceWith(items[2]);
        expect(field().value).toBe("Gamma");
        expect(field().getAttribute("aria-expanded")).toBe("false");
        expect(document.activeElement).toBe(field());
    });

    it("opens the list with ArrowDown and moves the focus onto the selected item", async () => {
        const user = userEvent.setup();
        render(<Dropdown searchable label={LABEL} items={items} defaultValue={items[2]} />);

        await user.tab();
        expect(document.activeElement).toBe(field());

        await user.keyboard("{ArrowDown}");

        expect(field().getAttribute("aria-expanded")).toBe("true");
        expect(document.activeElement).toBe(screen.getByRole("option", { name: "Gamma" }));
    });
});

it("handles outside clicks with quotes and backslashes in the field id", async () => {
    const user = userEvent.setup();
    render(<Dropdown id={'lang"\\name'} label={LABEL} items={items} searchable />);

    await user.click(field());
    expect(field().getAttribute("aria-expanded")).toBe("true");
    await user.click(document.body);
    expect(field().getAttribute("aria-expanded")).toBe("false");
});
