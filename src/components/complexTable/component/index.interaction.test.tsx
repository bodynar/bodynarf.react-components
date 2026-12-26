// @vitest-environment jsdom
import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { type FC, useState } from "react";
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
