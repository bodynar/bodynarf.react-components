// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { type FC, StrictMode, useRef, useState } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";

import { type PagedRequest, useComplexTable } from "@bbr/hooks";

import type { ComplexTableItem } from "../types";
import type { TableHeading } from "../../table/types";
import ComplexTable from "./index";

type Row = ComplexTableItem & { name: string };

type Page = { items: Array<Row>; total: number };

type TableProps = {
    totalCount: number;
    fetchPage: (params: PagedRequest) => Promise<Page>;
};

const HEADINGS: Array<TableHeading> = [{ caption: "Name", name: "name", sortable: false }];

const ITEMS: Array<Row> = [
    { id: "1", name: "One" },
    { id: "2", name: "Two" }
];

const SEARCH = {
    searchPlaceholder: "Search",
    noItemsFoundBySearchCaption: "Nothing found",
    searchProps: { searchType: "byButton" as const, searchButtonCaption: "Find" }
};

/** The table on the hook, the way an application wires it: `fetchPage` stands for the request to the server */
const Table: FC<TableProps> = ({ fetchPage, totalCount }) => {
    const [items, setItems] = useState<Array<Row>>(ITEMS);
    const { tableProps } = useComplexTable({
        totalCount,
        pageSize: 10,
        loadPage: async (params) => {
            const page = await fetchPage(params);

            setItems(page.items);

            return page.total;
        }
    });

    return <ComplexTable {...tableProps} items={items} headings={HEADINGS} searchConfig={SEARCH} noItemsCaption="No items" />;
};

const pageButton = (page: number): HTMLElement => screen.getByRole("button", { name: String(page) });

/** The search field of the table is an `input[type=search]` */
const searchField = (): HTMLElement => screen.getByRole("searchbox", { name: "Search" });

const findButton = (): HTMLElement => screen.getByRole("button", { name: "Find" });

afterEach(cleanup);

describe("ComplexTable with useComplexTable (interaction)", () => {
    it("loads the last existing page when the owner reports fewer pages than the open one", async () => {
        const user = userEvent.setup();
        const server = { total: 30 };
        const fetchPage = vi.fn<(params: PagedRequest) => Promise<Page>>(() => Promise.resolve({ items: ITEMS, total: server.total }));
        const { rerender } = render(<Table fetchPage={fetchPage} totalCount={server.total} />);

        // The third page of three is open
        await user.click(pageButton(3));

        expect(fetchPage).toHaveBeenLastCalledWith(expect.objectContaining({ offset: 20, limit: 10 }));
        await waitFor(() => expect(pageButton(3).getAttribute("aria-current")).toBe("page"));

        // A part of the items is gone on the server: the third page no longer exists
        server.total = 15;
        rerender(<Table fetchPage={fetchPage} totalCount={server.total} />);

        await waitFor(() => expect(pageButton(2).getAttribute("aria-current")).toBe("page"));
        expect(fetchPage).toHaveBeenLastCalledWith(expect.objectContaining({ offset: 10, limit: 10 }));
        expect(screen.queryByRole("button", { name: "3" })).toBeNull();
    });

    it("runs the search by the button on every click, the same text included", async () => {
        const user = userEvent.setup();
        const fetchPage = vi.fn<(params: PagedRequest) => Promise<Page>>(() => Promise.resolve({ items: ITEMS, total: 30 }));
        render(<Table fetchPage={fetchPage} totalCount={30} />);

        await user.type(searchField(), "ab");
        await user.click(findButton());

        expect(fetchPage).toHaveBeenLastCalledWith(expect.objectContaining({ offset: 0, limit: 10, search: "ab" }));

        await user.click(findButton());

        expect(fetchPage).toHaveBeenCalledTimes(2);
        expect(fetchPage).toHaveBeenLastCalledWith(expect.objectContaining({ offset: 0, limit: 10, search: "ab" }));
    });

    it("runs the search by Enter in the field and drops it when the field is emptied", async () => {
        const user = userEvent.setup();
        const fetchPage = vi.fn<(params: PagedRequest) => Promise<Page>>(() => Promise.resolve({ items: ITEMS, total: 30 }));
        render(<Table fetchPage={fetchPage} totalCount={30} />);

        await user.type(searchField(), "ab{Enter}");

        expect(fetchPage).toHaveBeenLastCalledWith(expect.objectContaining({ search: "ab" }));

        await user.clear(searchField());
        await user.keyboard("{Enter}");

        expect(fetchPage).toHaveBeenCalledTimes(2);
        expect(fetchPage).toHaveBeenLastCalledWith(expect.objectContaining({ search: undefined }));
    });
});

it("keeps selection and action clicks separate from row activation", async () => {
    const user = userEvent.setup();
    const onRowClick = vi.fn();
    const edit = vi.fn();
    render(
        <ComplexTable
            items={ITEMS}
            headings={HEADINGS}
            noItemsCaption="Empty"
            onRowClick={onRowClick}
            actions={[{ name: "pencil", title: "Edit", onClick: edit }]}
            selectionBarConfig={{ type: "Button list", selectedCountPlaceholder: String, actions: [] }}
        />
    );
    const first = screen.getByText("One");
    const row = first.closest("tr");
    if (!row) {
        throw new Error("Missing row");
    }
    await user.click(within(row).getByRole("checkbox"));
    await user.click(within(row).getByRole("button", { name: "Edit" }));
    await user.keyboard("{Enter} ");
    expect(edit).toHaveBeenCalledTimes(3);
    expect(onRowClick).not.toHaveBeenCalled();
    await user.click(first);
    expect(onRowClick).toHaveBeenCalledExactlyOnceWith("1");
});

describe("accepted page announcements", () => {
    const message = "<strong>Page 2</strong>";
    const page = (key?: string | number, text = message, items = ITEMS, selectedRows: Array<string> = []) => (
        <StrictMode>
            <ComplexTable
                items={items}
                headings={HEADINGS}
                noItemsCaption="Empty"
                selectedRows={selectedRows}
                resultAnnouncement={key === undefined ? undefined : { key, text }}
            />
        </StrictMode>
    );

    const region = () => document.querySelectorAll('.bbr-complex-table__wrapper > [aria-live="polite"]');
    const observers = new Set<MutationObserver>();

    const observeMessages = (element: Element) => {
        const messages: Array<string> = [];
        const record = (entries: Array<MutationRecord>) => {
            for (const entry of entries) {
                const nodes = entry.type === "characterData" ? [entry.target] : Array.from(entry.addedNodes);
                for (const node of nodes) {
                    if (node.textContent) messages.push(node.textContent);
                }
            }
        };
        const observer = new MutationObserver(record);
        observer.observe(element, { childList: true, subtree: true, characterData: true });
        observers.add(observer);
        return () => {
            record(observer.takeRecords());
            return messages.splice(0);
        };
    };

    afterEach(() => {
        for (const observer of observers) observer.disconnect();
        observers.clear();
        vi.useRealTimers();
    });

    it("hydrates a single empty region, publishes after mount and distinguishes string and numeric keys", () => {
        vi.useFakeTimers();
        const container = document.body.appendChild(document.createElement("div"));
        container.innerHTML = renderToString(page(1));
        const result = region().item(0);
        const messages = observeMessages(result);

        const { rerender } = render(page(1), { container, hydrate: true });
        expect(result.textContent).toBe("");
        vi.runOnlyPendingTimers();
        expect(messages()).toEqual([message]);
        expect(result.textContent).toBe(message);
        expect(result.children).toHaveLength(0);

        rerender(page(1, "Edited", ITEMS, ["1"]));
        vi.runOnlyPendingTimers();
        expect(messages()).toEqual([]);

        rerender(page("1"));
        expect(result.textContent).toBe("");
        expect(messages()).toEqual([]);
        vi.runOnlyPendingTimers();
        expect(messages()).toEqual([message]);
        expect(result.textContent).toBe(message);

        rerender(page(2, "No matches", []));
        vi.runOnlyPendingTimers();
        expect(region()).toHaveLength(1);
        expect(region().item(0)).toBe(result);
        expect(result.textContent).toBe("No matches");
    });

    it("ignores blank messages, preserves focus and cancels pending publications on opt-out and unmount", () => {
        vi.useFakeTimers();
        const { rerender, unmount } = render(page(0, "   "));
        const result = region().item(0);
        vi.runOnlyPendingTimers();
        expect(result.textContent).toBe("");

        const control = document.body.appendChild(document.createElement("button"));
        control.focus();
        rerender(page(0, "Page 2"));
        vi.runOnlyPendingTimers();
        expect(document.activeElement).toBe(control);
        expect(result.textContent).toBe("Page 2");
        control.remove();

        rerender(page(1));
        rerender(page());
        vi.runOnlyPendingTimers();
        expect(region()).toHaveLength(0);
        expect(result.textContent).toBe("");

        rerender(page(0));
        const replacement = region().item(0);
        vi.runOnlyPendingTimers();
        expect(replacement.textContent).toBe("");
        rerender(page(2));
        unmount();
        vi.runOnlyPendingTimers();
        expect(replacement.textContent).toBe("");
    });

    it("publishes only the accepted response across races, errors and cancellation", () => {
        vi.useFakeTimers();

        const Parent: FC = () => {
            const [loading, setLoading] = useState(false);
            const [accepted, setAccepted] = useState({ key: 0, text: "Initial result" });
            const request = useRef(0);

            const load = (delay: number, text?: string) => {
                const key = ++request.current;
                setLoading(true);
                window.setTimeout(() => {
                    if (key !== request.current) return;
                    if (text) setAccepted({ key, text });
                    setLoading(false);
                }, delay);
            };

            return (
                <>
                    <button type="button" onClick={() => load(500, "Stale result")}>
                        Slow
                    </button>
                    <button type="button" onClick={() => load(10, "Page 2")}>
                        Fast
                    </button>
                    <button type="button" onClick={() => load(10)}>
                        Fail
                    </button>
                    <button
                        type="button"
                        onClick={() => {
                            request.current++;
                            setLoading(false);
                        }}
                    >
                        Cancel
                    </button>
                    <ComplexTable
                        items={ITEMS}
                        loading={loading}
                        headings={HEADINGS}
                        noItemsCaption="Empty"
                        resultAnnouncement={accepted}
                    />
                </>
            );
        };

        render(<Parent />);
        const result = region().item(0);
        const advance = (ms: number) =>
            act(() => {
                vi.advanceTimersByTime(ms);
            });
        const press = (name: string) => fireEvent.click(screen.getByRole("button", { name }));
        advance(200);
        expect(result.textContent).toBe("Initial result");
        const messages = observeMessages(result);

        press("Slow");
        press("Fast");
        expect(screen.getByRole("status", { name: "Loading" })).toBeTruthy();
        expect(result.textContent).toBe("Initial result");
        expect(messages()).toEqual([]);
        advance(10);
        expect(screen.queryByRole("status")).toBeNull();
        expect(result.textContent).toBe("");
        advance(200);
        expect(result.textContent).toBe("Page 2");
        expect(messages()).toEqual(["Page 2"]);
        advance(500);

        press("Fail");
        advance(10);
        advance(200);
        press("Slow");
        press("Cancel");
        advance(1000);
        expect(result.textContent).toBe("Page 2");
        expect(messages()).toEqual([]);
    });
});
