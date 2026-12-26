// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import type { AutoCompleteItem } from "../types";
import AutoComplete from "./index";

const items: AutoCompleteItem[] = [
    { id: "alpha", label: "Alpha" },
    { id: "alps", label: "Alps" },
    { id: "beta", label: "Beta" }
];

/** Text of every option of the open list, in the order of the list */
const options = (): Array<string | null> => screen.getAllByRole("option").map((option) => option.textContent);

const selectedOptions = (): Array<string | null> => screen.queryAllByRole("option", { selected: true }).map((option) => option.textContent);

/** Text of the field */
const fieldValue = (): string => screen.getByRole<HTMLInputElement>("combobox").value;

/** `id` of the option the keyboard is on, through `aria-activedescendant` of the field */
const activeOptionId = (): string | null => screen.getByRole("combobox").getAttribute("aria-activedescendant");

/** Moves the fake clock inside `act`, so that the work the timers cause is done when the promise is resolved */
const advance = async (ms: number): Promise<void> => {
    await act(async () => {
        await vi.advanceTimersByTimeAsync(ms);
    });
};

/** Lets the microtasks run inside `act`: a search response given before the call is applied to the DOM by the time it is over */
const settle = (): Promise<void> =>
    act(async () => {
        await Promise.resolve();
    });

/** The fake clock also moves with the real time: Testing Library drains its wrappers through a timer it cannot advance itself */
const setupTimedUser = (): ReturnType<typeof userEvent.setup> => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    return userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
};

afterEach(() => {
    cleanup();
    vi.useRealTimers();
});

describe("AutoComplete (interaction)", () => {
    it.each(["readonly", "disabled"] as const)("closes an open list and skips blur selection when %s", (prop) => {
        const onSelect = vi.fn();
        const control = (locked: boolean) => <AutoComplete {...{ [prop]: locked }} items={items} defaultValue="Be" onSelect={onSelect} />;
        const { rerender } = render(control(false));
        const input = screen.getByRole("combobox");
        fireEvent.focus(input);
        fireEvent.keyDown(input, { key: "ArrowDown" });
        expect(activeOptionId()).toBe(screen.getByRole("option").id);
        rerender(control(true));
        expect(screen.queryByRole("listbox")).toBeNull();
        fireEvent.keyDown(input, { key: "Enter" });
        fireEvent.blur(input);
        expect(onSelect).not.toHaveBeenCalled();
        expect(fieldValue()).toBe("Be");
        rerender(control(false));
        expect(screen.queryByRole("listbox")).toBeNull();
        fireEvent.focus(input);
        fireEvent.mouseDown(screen.getByRole("option"));
        expect(onSelect).toHaveBeenCalledWith(items[2]);
    });

    it("leaves a readonly prefix untouched when tabbing through the field", async () => {
        const user = userEvent.setup();
        const onSelect = vi.fn();
        render(<AutoComplete readonly items={items} defaultValue="Be" onSelect={onSelect} />);
        await user.tab();
        expect(document.activeElement).toBe(screen.getByRole("combobox"));
        await user.tab();
        expect(fieldValue()).toBe("Be");
        expect(onSelect).not.toHaveBeenCalled();
    });

    it("discards a pending response even after the field is re-enabled", async () => {
        const response = Promise.withResolvers<AutoCompleteItem[]>();
        const onSearch = vi.fn(() => response.promise);
        const control = (disabled: boolean) => <AutoComplete disabled={disabled} onSearch={onSearch} defaultValue="Al" />;
        const { rerender } = render(control(false));
        fireEvent.focus(screen.getByRole("combobox"));
        await settle();
        expect(onSearch).toHaveBeenCalledWith("Al");
        rerender(control(true));
        rerender(control(false));
        response.resolve(items);
        await settle();
        expect(screen.queryByRole("listbox")).toBeNull();
    });

    it("cancels the debounce when editing becomes unavailable", async () => {
        vi.useFakeTimers();
        const onSearch = vi.fn();
        const { rerender } = render(<AutoComplete onSearch={onSearch} debounce={100} />);
        fireEvent.change(screen.getByRole("combobox"), { target: { value: "Al" } });
        rerender(<AutoComplete readonly onSearch={onSearch} debounce={100} />);
        await advance(100);
        expect(onSearch).not.toHaveBeenCalled();
    });

    it("does not start a second remote search on focus or click while the provider is busy", async () => {
        const user = userEvent.setup();
        const onSearch = vi.fn(() => items);
        const { rerender } = render(<AutoComplete isSearching onSearch={onSearch} defaultValue="Al" />);
        const input = screen.getByRole("combobox");
        await user.click(input);
        expect(onSearch).not.toHaveBeenCalled();
        rerender(<AutoComplete onSearch={onSearch} defaultValue="Al" />);
        await user.click(input);
        expect(onSearch).toHaveBeenCalledTimes(1);
    });

    it("does not substitute static items when a search provider returns no array", async () => {
        const onSelect = vi.fn();
        const user = userEvent.setup();
        render(<AutoComplete items={items} defaultValue="Beta" onSearch={vi.fn()} onSelect={onSelect} />);
        await user.click(screen.getByRole("combobox"));
        expect(screen.queryByRole("option")).toBeNull();
        await user.tab();
        expect(onSelect).not.toHaveBeenCalled();
    });

    it("links the label, hint and open list to the field across id changes", async () => {
        const user = userEvent.setup();
        const control = (id?: string) => (
            <AutoComplete id={id} items={items} defaultValue="Al" label={{ caption: "City" }} hint={{ content: "Choose a city" }} />
        );
        const { rerender } = render(control());
        const input = screen.getByRole<HTMLInputElement>("combobox");
        await user.click(screen.getByText("City"));
        expect(document.activeElement).toBe(input);
        expect(input.id).not.toBe("");
        expect(input.name).toBe(input.id);
        rerender(control("city"));
        expect(screen.getByRole("combobox", { name: "City", description: "Choose a city" })).toBe(input);
        expect(input.id).toBe("city");
        expect(input.name).toBe("city");
        expect(input.getAttribute("aria-controls")).toBe(screen.getByRole("listbox").id);
        await user.keyboard("{ArrowDown}");
        expect(activeOptionId()).toBe(screen.getByRole("option", { name: "Alpha" }).id);
    });

    it.each([0, 1000])("selects a unique static prefix on blur after %i ms", async (elapsed) => {
        vi.useFakeTimers();
        const onSelect = vi.fn();
        render(<AutoComplete items={items} debounce={1000} onSelect={onSelect} />);
        const input = screen.getByRole("combobox");
        act(() => input.focus());
        fireEvent.change(input, { target: { value: "be" } });
        await advance(elapsed);
        act(() => input.blur());
        expect(onSelect).toHaveBeenCalledExactlyOnceWith(items[2]);
        expect(fieldValue()).toBe("Beta");
        expect(input.getAttribute("aria-invalid")).not.toBe("true");
        await advance(1000);
        expect(screen.queryByRole("listbox")).toBeNull();
    });

    it("does not mistake a truncated static list for a unique prefix", async () => {
        const onSelect = vi.fn();
        render(<AutoComplete items={items} defaultValue="Al" maxSuggestions={1} onSelect={onSelect} />);
        const user = userEvent.setup();
        await user.click(screen.getByRole("combobox"));
        expect(options()).toEqual(["Alpha"]);
        await user.tab();
        expect(onSelect).toHaveBeenCalledExactlyOnceWith(undefined);
        expect(fieldValue()).toBe("Al");
    });

    it("does not confirm a delayed label from the old provider after switching to static items", async () => {
        const user = userEvent.setup();
        const onSelect = vi.fn();
        const { rerender } = render(<AutoComplete clearable value="Al" onSelect={onSelect} onSearch={() => items} />);
        await user.click(screen.getByRole("combobox"));
        await user.click(await screen.findByRole("option", { name: "Alpha" }));
        rerender(<AutoComplete clearable items={items} value="Alpha" onSelect={onSelect} />);
        expect(screen.queryByRole("button", { name: "Clear" })).toBeNull();
        expect(onSelect).toHaveBeenCalledExactlyOnceWith(items[0]);
    });

    it("keeps the query but drops the selected identity when switching sources", async () => {
        const user = userEvent.setup();
        const onSelect = vi.fn();
        const control = (key: string) => (
            <AutoComplete clearable searchKey={key} defaultValue="Al" onSelect={onSelect} onSearch={() => [{ id: key, label: "Alpha" }]} />
        );
        const { rerender } = render(control("old"));
        const input = screen.getByRole("combobox");
        await user.click(input);
        await user.click(await screen.findByRole("option", { name: "Alpha" }));
        rerender(control("old"));
        expect(screen.getByRole("button", { name: "Clear" })).toBeTruthy();
        rerender(control("new"));
        expect(fieldValue()).toBe("Alpha");
        expect(screen.queryByRole("button", { name: "Clear" })).toBeNull();
        expect(onSelect).toHaveBeenCalledExactlyOnceWith({ id: "old", label: "Alpha" });
        await user.click(input);
        await screen.findByRole("option", { name: "Alpha" });
        await user.tab();
        expect(onSelect).toHaveBeenNthCalledWith(2, { id: "new", label: "Alpha" });
    });

    it("validates again on the next visit if the parent declined the choice", async () => {
        const user = userEvent.setup();
        const onSelect = vi.fn();
        render(<AutoComplete value="Al" items={items} onSelect={onSelect} />);
        const input = screen.getByRole("combobox");
        await user.click(input);
        await user.click(screen.getByRole("option", { name: "Alpha" }));
        await user.tab();
        expect(onSelect).toHaveBeenCalledExactlyOnceWith(items[0]);
        await user.click(input);
        await user.tab();
        expect(input.getAttribute("aria-invalid")).toBe("true");
        expect(onSelect).toHaveBeenNthCalledWith(2, undefined);
    });

    it("clamps negative limits and defaults non-finite limits", async () => {
        const { rerender } = render(<AutoComplete items={items} defaultValue="Al" maxSuggestions={-1} />);
        await userEvent.setup().click(screen.getByRole("combobox"));
        expect(screen.queryByRole("option")).toBeNull();
        rerender(<AutoComplete items={items} defaultValue="Al" maxSuggestions={NaN} />);
        expect(options()).toEqual(["Alpha", "Alps"]);
    });

    it("cancels the debounce before it can send old text to a new source", async () => {
        vi.useFakeTimers();
        const first = vi.fn(() => items);
        const second = vi.fn(() => items);
        const { rerender } = render(<AutoComplete searchKey="first" onSearch={first} />);
        const input = screen.getByRole("combobox");
        fireEvent.change(input, { target: { value: "private" } });
        await advance(299);
        rerender(<AutoComplete searchKey="second" onSearch={second} />);
        await advance(301);
        expect(first).not.toHaveBeenCalled();
        expect(second).not.toHaveBeenCalled();
        expect(fieldValue()).toBe("private");
        fireEvent.change(input, { target: { value: "new" } });
        await advance(300);
        expect(second).toHaveBeenCalledExactlyOnceWith("new");
    });

    it("uses the latest callback for a pending debounce on the same source", async () => {
        vi.useFakeTimers();
        const search = vi.fn(() => items);
        const { rerender } = render(<AutoComplete onSearch={() => []} />);
        fireEvent.change(screen.getByRole("combobox"), { target: { value: "Al" } });
        await advance(250);
        rerender(<AutoComplete onSearch={search} />);
        await advance(50);
        expect(search).toHaveBeenCalledExactlyOnceWith("Al");
    });

    it.each([true, false])("keeps the IME draft and only searches committed text (compositionstart: %s)", async (started) => {
        vi.useFakeTimers();
        const onSearch = vi.fn(() => []);
        const onValueChange = vi.fn();
        const control = () => <AutoComplete value="" onSearch={onSearch} onValueChange={onValueChange} />;
        const { rerender } = render(control());
        const input = screen.getByRole("combobox");
        act(() => input.focus());
        if (started) fireEvent.compositionStart(input);
        fireEvent.input(input, { isComposing: true, target: { value: "に" } });
        rerender(control());
        expect(fieldValue()).toBe("に");
        await advance(300);
        expect(onSearch).not.toHaveBeenCalled();
        expect(onValueChange).not.toHaveBeenCalled();
        fireEvent.compositionEnd(input, { target: { value: "日" } });
        expect(onValueChange).toHaveBeenCalledExactlyOnceWith("日");
        rerender(<AutoComplete value="日" onSearch={onSearch} onValueChange={onValueChange} />);
        await advance(300);
        expect(onSearch).toHaveBeenCalledExactlyOnceWith("日");
    });

    it("keeps an in-flight answer and the open list across inline callback renders", async () => {
        const { promise, resolve } = Promise.withResolvers<AutoCompleteItem[]>();
        const search = vi.fn(() => promise);
        const parent = () => <AutoComplete defaultValue="Al" onSearch={() => search()} />;
        const { rerender } = render(parent());
        await userEvent.setup().click(screen.getByRole("combobox"));
        rerender(parent());
        resolve(items.slice(0, 2));
        await settle();
        expect(options()).toEqual(["Alpha", "Alps"]);
        rerender(parent());
        expect(options()).toEqual(["Alpha", "Alps"]);
        expect(search).toHaveBeenCalledTimes(1);
    });

    it("does not invalidate text on blur before a search completes", async () => {
        const onSelect = vi.fn();
        const { promise, resolve } = Promise.withResolvers<AutoCompleteItem[]>();
        render(<AutoComplete defaultValue="Al" onSearch={() => promise} onSelect={onSelect} />);
        const input = screen.getByRole("combobox");
        act(() => input.focus());
        await settle();
        act(() => input.blur());
        resolve(items);
        await settle();
        expect(onSelect).not.toHaveBeenCalled();
        expect(input.getAttribute("aria-invalid")).not.toBe("true");
        expect(screen.queryByRole("listbox")).toBeNull();
    });

    it("reports a completed empty result only once on repeated blur", async () => {
        const onSelect = vi.fn();
        render(<AutoComplete defaultValue="Al" onSearch={() => []} onSelect={onSelect} />);
        const input = screen.getByRole("combobox");
        act(() => input.focus());
        await settle();
        fireEvent.blur(input);
        fireEvent.blur(input);
        expect(onSelect).toHaveBeenCalledExactlyOnceWith(undefined);
        expect(input.getAttribute("aria-invalid")).toBe("true");
    });

    it("keeps a confirmed selection when composition is cancelled", () => {
        render(<AutoComplete clearable items={items} defaultValue="Alpha" />);
        const input = screen.getByRole("combobox");
        fireEvent.blur(input);
        act(() => input.focus());
        fireEvent.compositionStart(input);
        fireEvent.input(input, { target: { value: "新" }, isComposing: true });
        expect(screen.queryByRole("button", { name: "Clear" })).toBeNull();
        fireEvent.compositionEnd(input, { target: { value: "Alpha" } });
        expect(screen.getByRole("button", { name: "Clear" })).toBeTruthy();
    });

    it("uses the current items and limit for an open list", async () => {
        const user = userEvent.setup();
        const { rerender } = render(<AutoComplete items={items} defaultValue="Al" />);
        await user.click(screen.getByRole("combobox"));
        expect(options()).toEqual(["Alpha", "Alps"]);
        await user.keyboard("{End}");
        rerender(<AutoComplete items={items} defaultValue="Al" maxSuggestions={1} />);
        expect(options()).toEqual(["Alpha"]);
        expect(activeOptionId()).toBeNull();
        rerender(<AutoComplete items={[{ id: "al", label: "Alpine" }]} defaultValue="Al" />);
        expect(options()).toEqual(["Alpine"]);
    });

    it("drops a pending answer when the search provider changes", async () => {
        const user = userEvent.setup();
        const { promise, resolve } = Promise.withResolvers<AutoCompleteItem[]>();
        const { rerender } = render(<AutoComplete searchKey="first" defaultValue="Al" onSearch={() => promise} />);
        await user.click(screen.getByRole("combobox"));
        rerender(<AutoComplete searchKey="second" defaultValue="Al" onSearch={() => items.slice(1, 2)} />);
        resolve(items);
        await settle();
        expect(screen.queryByRole("option", { name: "Alpha" })).toBeNull();
        await user.click(screen.getByRole("combobox"));
        expect(options()).toEqual(["Alps"]);
    });

    it("discards cached options on a source switch without remounting the input", async () => {
        const inputFor = (searchKey: number) => <AutoComplete searchKey={searchKey} defaultValue="Al" onSearch={() => items} />;
        const { rerender } = render(inputFor(1));
        const input = screen.getByRole("combobox");
        await userEvent.setup().click(input);
        expect(options()).toContain("Alpha");
        rerender(inputFor(2));
        expect(screen.queryByRole("listbox")).toBeNull();
        expect(document.activeElement).toBe(input);
        expect(fieldValue()).toBe("Al");
    });

    it("keeps the final composition text after blur without starting a search", async () => {
        const onSearch = vi.fn(() => items);
        const onValueChange = vi.fn();
        render(<AutoComplete onSearch={onSearch} onValueChange={onValueChange} debounce={0} />);
        const input = screen.getByRole("combobox");
        act(() => input.focus());
        fireEvent.compositionStart(input);
        act(() => input.blur());
        fireEvent.compositionEnd(input, { target: { value: "文" } });
        await settle();
        expect(onValueChange).toHaveBeenCalledExactlyOnceWith("文");
        expect(fieldValue()).toBe("文");
        expect(onSearch).not.toHaveBeenCalled();
    });

    it("clears the old error and never reopens a dismissed list when controlled text returns", async () => {
        const user = userEvent.setup();
        const control = (value: string) => <AutoComplete value={value} items={items} />;
        const { rerender } = render(control("unknown"));
        const input = screen.getByRole("combobox");
        await user.click(input);
        await user.tab();
        expect(input.getAttribute("aria-invalid")).toBe("true");
        rerender(control("Alpha"));
        expect(input.getAttribute("aria-invalid")).not.toBe("true");
        await user.click(input);
        expect(options()).toEqual(["Alpha"]);
        rerender(control("other"));
        fireEvent.click(document.body);
        rerender(control("Alpha"));
        expect(screen.queryByRole("listbox")).toBeNull();
    });

    it("waits for the parent to apply the selected label and forgets it on a later replacement", async () => {
        const user = userEvent.setup();
        const onSelect = vi.fn();
        const control = (value: string) => <AutoComplete clearable items={items} value={value} onSelect={onSelect} />;
        const { rerender } = render(control("Al"));
        await user.click(screen.getByRole("combobox"));
        await user.click(screen.getByRole("option", { name: "Alpha" }));
        expect(onSelect).toHaveBeenCalledExactlyOnceWith(items[0]);
        expect(fieldValue()).toBe("Al");
        expect(screen.queryByRole("button", { name: "Clear" })).toBeNull();

        fireEvent.blur(screen.getByRole("combobox"));
        expect(onSelect).toHaveBeenCalledExactlyOnceWith(items[0]);
        rerender(control("Alpha"));
        expect(screen.getByRole("button", { name: "Clear" })).toBeTruthy();
        rerender(control("Al"));
        rerender(control("Alpha"));
        expect(screen.queryByRole("button", { name: "Clear" })).toBeNull();
    });

    it("opens the list for the typed text once the debounce is over", async () => {
        vi.useFakeTimers();
        const onSearch = vi.fn((query: string): AutoCompleteItem[] => items.filter((item) => item.label.toLowerCase().startsWith(query)));
        render(<AutoComplete onSearch={onSearch} debounce={1000} />);

        fireEvent.change(screen.getByRole("combobox"), { target: { value: "be" } });
        await advance(999);

        expect(onSearch).not.toHaveBeenCalled();
        expect(screen.queryByRole("listbox")).toBeNull();

        await advance(1);

        expect(onSearch).toHaveBeenCalledExactlyOnceWith("be");
        expect(options()).toEqual(["Beta"]);
    });

    it("ignores a late response to the text that is no longer in the field", async () => {
        const user = setupTimedUser();
        /** Resolvers of the started searches, by query */
        const pending = new Map<string, (results: AutoCompleteItem[]) => void>();
        const onSearch = vi.fn(
            (query: string): Promise<AutoCompleteItem[]> =>
                new Promise<AutoCompleteItem[]>((resolve) => {
                    pending.set(query, resolve);
                })
        );
        render(<AutoComplete onSearch={onSearch} />);

        await user.type(screen.getByRole("combobox"), "b");
        await advance(300);
        expect(onSearch).toHaveBeenCalledExactlyOnceWith("b");

        await user.type(screen.getByRole("combobox"), "e");
        await advance(300);
        expect(onSearch).toHaveBeenLastCalledWith("be");

        // The response to the shorter text comes while the field shows the longer one: it belongs to the previous request
        expect(pending.has("b")).toBe(true);
        pending.get("b")?.([{ id: "berlin", label: "Berlin" }]);
        await settle();

        expect(screen.queryByRole("listbox")).toBeNull();

        expect(pending.has("be")).toBe(true);
        pending.get("be")?.([{ id: "bern", label: "Bern" }]);
        await settle();

        expect(options()).toEqual(["Bern"]);
    });

    it("keeps the list closed when a response comes after the field is cleared", async () => {
        const user = setupTimedUser();
        let resolveSearch: ((results: AutoCompleteItem[]) => void) | undefined;
        const onSearch = vi.fn(
            (): Promise<AutoCompleteItem[]> =>
                new Promise<AutoCompleteItem[]>((resolve) => {
                    resolveSearch = resolve;
                })
        );
        render(<AutoComplete onSearch={onSearch} />);

        await user.type(screen.getByRole("combobox"), "be");
        await advance(300);
        expect(onSearch).toHaveBeenCalledExactlyOnceWith("be");

        await user.clear(screen.getByRole("combobox"));

        resolveSearch?.(items);
        await settle();

        expect(screen.queryByRole("listbox")).toBeNull();
        expect(screen.getByRole("combobox").getAttribute("aria-expanded")).toBe("false");
    });

    it("keeps the list closed after Escape when the parent re-renders with new items and onSearch", async () => {
        const user = setupTimedUser();
        const onSearch = (): AutoCompleteItem[] => items;
        const { rerender } = render(<AutoComplete items={items} onSearch={onSearch} />);

        await user.type(screen.getByRole("combobox"), "be");
        await advance(300);
        expect(options()).toEqual(["Alpha", "Alps", "Beta"]);

        await user.keyboard("{Escape}");
        expect(screen.queryByRole("listbox")).toBeNull();

        rerender(<AutoComplete items={[...items]} onSearch={(): AutoCompleteItem[] => items} />);

        expect(screen.queryByRole("listbox")).toBeNull();
        expect(screen.getByRole("combobox").getAttribute("aria-expanded")).toBe("false");
    });

    it("keeps the list closed after a selection when the parent re-renders with new items and onSearch", async () => {
        const user = setupTimedUser();
        const { rerender } = render(<AutoComplete items={items} />);

        await user.type(screen.getByRole("combobox"), "al");
        await advance(300);
        expect(options()).toEqual(["Alpha", "Alps"]);

        await user.click(screen.getByRole("option", { name: "Alps" }));

        expect(fieldValue()).toBe("Alps");
        expect(screen.queryByRole("listbox")).toBeNull();

        rerender(<AutoComplete items={[...items]} onSearch={(): AutoCompleteItem[] => items} />);

        expect(screen.queryByRole("listbox")).toBeNull();
        expect(screen.getByRole("combobox").getAttribute("aria-expanded")).toBe("false");
    });

    it("moves the active option with ArrowDown and ArrowUp and keeps it inside the list", async () => {
        const user = setupTimedUser();
        render(<AutoComplete items={items} />);

        await user.type(screen.getByRole("combobox"), "al");
        await advance(300);
        expect(screen.queryAllByRole("option", { selected: true })).toEqual([]);

        await user.keyboard("{ArrowDown}");
        expect(selectedOptions()).toEqual(["Alpha"]);

        await user.keyboard("{ArrowDown}");
        expect(selectedOptions()).toEqual(["Alps"]);
        expect(activeOptionId()).toBe(screen.getByRole("option", { name: "Alps" }).id);

        // The end of the list: the last option stays active
        await user.keyboard("{ArrowDown}");
        expect(selectedOptions()).toEqual(["Alps"]);

        await user.keyboard("{ArrowUp}");
        expect(selectedOptions()).toEqual(["Alpha"]);

        // The start of the list: the field is active again, no option
        await user.keyboard("{ArrowUp}");
        expect(screen.queryAllByRole("option", { selected: true })).toEqual([]);
        expect(activeOptionId()).toBeNull();
    });

    it("puts the active option on the first and the last option with Home and End", async () => {
        const user = setupTimedUser();
        render(<AutoComplete items={items} />);

        await user.type(screen.getByRole("combobox"), "al");
        await advance(300);

        await user.keyboard("{End}");
        expect(selectedOptions()).toEqual(["Alps"]);

        await user.keyboard("{Home}");
        expect(selectedOptions()).toEqual(["Alpha"]);
    });

    it("selects the active option with Enter", async () => {
        const user = setupTimedUser();
        const onSelect = vi.fn();
        render(<AutoComplete items={items} onSelect={onSelect} />);

        await user.type(screen.getByRole("combobox"), "al");
        await advance(300);

        await user.keyboard("{ArrowDown}{ArrowDown}{Enter}");

        expect(fieldValue()).toBe("Alps");
        expect(onSelect).toHaveBeenCalledExactlyOnceWith(items[1]);
        expect(screen.queryByRole("listbox")).toBeNull();
    });

    it("closes the list with Escape and keeps the typed text", async () => {
        const user = setupTimedUser();
        const onSelect = vi.fn();
        render(<AutoComplete items={items} onSelect={onSelect} />);

        await user.type(screen.getByRole("combobox"), "al");
        await advance(300);
        expect(options()).toEqual(["Alpha", "Alps"]);

        await user.keyboard("{Escape}");

        expect(screen.queryByRole("listbox")).toBeNull();
        expect(fieldValue()).toBe("al");
        expect(screen.getByRole("combobox").getAttribute("aria-expanded")).toBe("false");
        expect(onSelect).not.toHaveBeenCalled();
    });
    for (const failure of ["throw", "reject"]) {
        it(`drops options immediately and handles search failure (${failure})`, async () => {
            vi.useFakeTimers();
            const select = vi.fn();
            const search = (query: string) => {
                if (query === "a") {
                    return items.slice(0, 1);
                }

                if (failure === "throw") {
                    throw new Error("offline");
                }

                return Promise.reject(new Error("offline"));
            };

            render(<AutoComplete onSearch={search} onSelect={select} debounce={1000} />);
            const input = screen.getByRole("combobox");
            fireEvent.change(input, { target: { value: "a" } });
            await advance(1000);
            expect(screen.getByRole("option").textContent).toBe("Alpha");
            fireEvent.change(input, { target: { value: "al" } });
            expect(screen.queryByRole("option")).toBeNull();
            fireEvent.keyDown(input, { key: "ArrowDown" });
            fireEvent.keyDown(input, { key: "Enter" });
            expect(select).not.toHaveBeenCalled();
            await advance(1000);
            expect(screen.queryByRole("option")).toBeNull();
            fireEvent.blur(input);
            expect(select).not.toHaveBeenCalled();
            expect(fieldValue()).toBe("al");
        });
    }
});

it("accepts a return to the composed text after a different edit", () => {
    render(<AutoComplete onSearch={() => items} />);
    const input = screen.getByRole("combobox");
    act(() => input.focus());
    fireEvent.compositionStart(input);
    fireEvent.compositionEnd(input, { target: { value: "a" } });
    fireEvent.change(input, { target: { value: "ab" } });
    fireEvent.change(input, { target: { value: "a" } });
    expect(fieldValue()).toBe("a");
});

it("does not start a second search on a click during debounce", async () => {
    vi.useFakeTimers();
    const onSearch = vi.fn(() => items);
    render(<AutoComplete onSearch={onSearch} debounce={1000} />);
    const input = screen.getByRole("combobox");

    fireEvent.change(input, { target: { value: "al" } });
    act(() => input.focus());
    expect(document.activeElement).toBe(input);
    fireEvent.click(input);
    await settle();
    expect(onSearch).not.toHaveBeenCalled();
    await advance(1000);
    expect(onSearch).toHaveBeenCalledExactlyOnceWith("al");
});

it("cancels a pending search on an outside click without blur", async () => {
    vi.useFakeTimers();
    render(<AutoComplete items={items} />);
    fireEvent.change(screen.getByRole("combobox"), { target: { value: "al" } });
    fireEvent.click(document.body);
    await advance(300);
    expect(screen.queryByRole("listbox")).toBeNull();
});

it("validates a new controlled value after an earlier selection", () => {
    const onSelect = vi.fn();
    const { rerender } = render(<AutoComplete clearable items={items} value="Alpha" onSelect={onSelect} />);
    const input = screen.getByRole("combobox");

    fireEvent.blur(input);
    expect(onSelect).toHaveBeenLastCalledWith(items[0]);
    expect(screen.getByRole("button", { name: "Clear" })).toBeTruthy();

    rerender(<AutoComplete clearable items={items} value="unknown" onSelect={onSelect} />);
    expect(screen.queryByRole("button", { name: "Clear" })).toBeNull();
    fireEvent.blur(input);
    expect(onSelect).toHaveBeenLastCalledWith(undefined);
    expect(input.getAttribute("aria-invalid")).toBe("true");
});
