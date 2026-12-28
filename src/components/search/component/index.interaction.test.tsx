// @vitest-environment jsdom
import { renderToString } from "react-dom/server";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it, vi } from "vitest";

import Checkbox from "@bbr/components/primitives/checkbox";
import Dropdown from "@bbr/components/dropdown";
import Search from "./index";

afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
});

it.each(["byTyping", "byButton"] as const)("hydrates %s and keeps input focus after clearing", async (searchType) => {
    const search = vi.fn();
    const update = vi.fn();
    const user = userEvent.setup();
    const view = (theme?: string) => (
        <div data-bbr-theme={theme}>
            <Search searchType={searchType} caption="Find" onSearch={search} onValueChange={update} clearable />
        </div>
    );
    const container = document.body.appendChild(document.createElement("div"));
    container.innerHTML = renderToString(view("light"));
    const input = screen.getByRole<HTMLInputElement>("searchbox", { name: "Find" });
    const errors = vi.spyOn(console, "error");
    const warnings = vi.spyOn(console, "warn");
    const { rerender } = render(view("light"), { container, hydrate: true });
    expect(errors).not.toHaveBeenCalled();
    expect(warnings).not.toHaveBeenCalled();
    expect(container.firstElementChild?.getAttribute("data-bbr-theme")).toBe("light");
    await user.type(input, "ab");
    expect(update.mock.calls).toEqual([["a"], ["ab"]]);
    rerender(view("dark"));
    expect(container.firstElementChild?.getAttribute("data-bbr-theme")).toBe("dark");
    expect(screen.getByRole("searchbox")).toBe(input);
    expect(input.value).toBe("ab");
    await user.click(screen.getByRole("button", { name: "Clear" }));
    expect(document.activeElement).toBe(input);
    expect(input.value).toBe("");
    expect(update).toHaveBeenLastCalledWith("");
    expect(search.mock.calls).toEqual(searchType === "byTyping" ? [["a"], ["ab"], [""]] : []);
    rerender(view());
    expect(container.firstElementChild?.hasAttribute("data-bbr-theme")).toBe(false);
    expect(document.activeElement).toBe(input);
});

it("ignores composing Enter and consumes the next Enter without submitting", () => {
    const submit = vi.fn();
    const search = vi.fn();
    render(
        <form
            data-bbr-theme="dark"
            onSubmit={(event) => {
                event.preventDefault();
                submit();
            }}
        >
            <Search searchType="byButton" caption="Find" defaultValue="文字" onSearch={search} />
        </form>
    );
    const input = screen.getByRole("searchbox");
    input.focus();
    fireEvent.compositionStart(input);
    expect(fireEvent.keyDown(input, { key: "Enter", isComposing: true })).toBe(true);
    expect(search).not.toHaveBeenCalled();
    fireEvent.compositionEnd(input);
    // dispatchEvent returns false only when the cancelable event was prevented.
    expect(fireEvent.keyDown(input, { key: "Enter", cancelable: true })).toBe(false);
    expect(search.mock.calls).toEqual([["文字"]]);
    expect(submit).not.toHaveBeenCalled();
});

const items = ["Draft", "Archived"].map((value) => ({ id: value, value, displayValue: value }));

it("keeps the selection and native mixed state through keyboard navigation and a theme change", async () => {
    const user = userEvent.setup();
    const select = vi.fn();
    const toggle = vi.fn();
    const fields = (theme?: string) => (
        <div data-bbr-theme={theme}>
            <Dropdown label={{ caption: "Status" }} items={items} onSelect={select} />
            <Checkbox ariaLabel="Select all" checked={false} indeterminate onValueChange={toggle} />
        </div>
    );
    const container = document.body.appendChild(document.createElement("div"));
    container.innerHTML = renderToString(fields("light"));
    const trigger = screen.getByRole("button", { name: "Status" });
    const box = screen.getByRole<HTMLInputElement>("checkbox", { name: "Select all" });
    const errors = vi.spyOn(console, "error");
    const warnings = vi.spyOn(console, "warn");
    const { rerender } = render(fields("light"), { container, hydrate: true });
    expect(errors).not.toHaveBeenCalled();
    expect(warnings).not.toHaveBeenCalled();
    expect(container.firstElementChild?.getAttribute("data-bbr-theme")).toBe("light");
    trigger.focus();
    await user.keyboard("{ArrowDown}");
    expect(document.activeElement).toBe(screen.getByRole("option", { name: "Draft" }));
    await user.keyboard("{ArrowDown}{Escape}");
    expect(select).not.toHaveBeenCalled();
    expect(document.activeElement).toBe(trigger);
    await user.keyboard("{ArrowDown}{ArrowDown}{Enter}");
    expect(select).toHaveBeenCalledWith(items[1]);
    rerender(fields("dark"));
    expect(container.firstElementChild?.getAttribute("data-bbr-theme")).toBe("dark");
    expect(screen.getByRole("checkbox")).toBe(box);
    expect(screen.getByRole("button", { name: "Status" })).toBe(trigger);
    expect(trigger.textContent).toContain("Archived");
    await user.keyboard("{ArrowDown}");
    expect(document.activeElement).toBe(screen.getByRole("option", { name: "Archived" }));
    await user.tab();
    expect(document.activeElement).toBe(box);
    await user.keyboard(" ");
    expect(toggle).toHaveBeenCalledOnce();
    expect(box.indeterminate).toBe(true);
    rerender(fields());
    expect(container.firstElementChild?.hasAttribute("data-bbr-theme")).toBe(false);
    expect(screen.getByRole("checkbox")).toBe(box);
    expect(screen.getByRole("button", { name: "Status" })).toBe(trigger);
    expect(box.indeterminate).toBe(true);
    expect(box.checked).toBe(false);
    expect(trigger.textContent).toContain("Archived");
});

it.each([
    [false, false],
    [true, false],
    [false, true]
])("preserves disabled states (%s, %s)", async (checked, indeterminate) => {
    const change = vi.fn();
    const user = userEvent.setup();
    const view = (theme?: string) => (
        <div data-bbr-theme={theme}>
            <Search caption="Find" searchType="byTyping" onSearch={change} disabled defaultValue="Keep" clearable />
            <Dropdown label={{ caption: "Status" }} items={items} disabled onSelect={change} />
            <Checkbox label={{ caption: "Selected" }} checked={checked} indeterminate={indeterminate} disabled onValueChange={change} />
        </div>
    );
    const { rerender } = render(view("dark"));
    const box = screen.getByRole<HTMLInputElement>("checkbox", { name: "Selected" });
    await user.click(box);
    await user.click(screen.getByRole("button", { name: "Status" }));
    await user.type(screen.getByRole("searchbox"), "x");
    rerender(view());
    expect(screen.queryByRole("button", { name: "Clear" })).toBeNull();
    expect(screen.getByRole("checkbox")).toBe(box);
    expect(screen.getByRole<HTMLInputElement>("searchbox").value).toBe("Keep");
    expect(box.disabled).toBe(true);
    expect(box.checked).toBe(checked);
    expect(box.indeterminate).toBe(indeterminate);
    expect(change).not.toHaveBeenCalled();
});
