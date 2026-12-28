import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import type { ComplexTableAction, ComplexTableItem, ComplexTableProps } from "../types";
import type { TableHeading } from "../../table/types";
import ComplexTable from "./index";

type Row = ComplexTableItem & { name: string };

const HEADINGS: Array<TableHeading> = [{ caption: "Name", sortable: true, name: "name" }];

const ITEMS: Array<Row> = [
    { id: "1", name: "One" },
    { id: "2", name: "Two" }
];

const SEARCH = { searchPlaceholder: "Search", noItemsFoundBySearchCaption: "Nothing found" };

const render = (props: ComplexTableProps<Row>): string => renderToString(<ComplexTable {...props} />);

const filled = (props: Partial<ComplexTableProps<Row>>): string =>
    render({ items: ITEMS, headings: HEADINGS, noItemsCaption: "No items", ...props });

const empty = (props: Partial<ComplexTableProps<Row>>): string =>
    render({ items: [], headings: HEADINGS, noItemsCaption: "No items", ...props });

const getPageButtons = (html: string): Array<string> => Array.from(html.matchAll(/data-page="(\d+)"/g), ([, page]) => page as string);

describe("ComplexTable (server render)", () => {
    it.each([filled, empty])("forwards the density to both table branches without changing the default", (page) => {
        const original = page({});
        expect(original).toContain('class="bbr-table table');
        expect(original).not.toContain("is-narrow");
        expect(page({ tableConfig: { narrow: false } })).toBe(original);
        expect(page({ tableConfig: { narrow: true } })).toMatch(/<table[^>]*class="[^"]*\bis-narrow\b/);
    });

    it.each([filled, empty])("omits the result region by default and keeps localized messages out of SSR", (page) => {
        expect(page({})).not.toContain('aria-live="polite"');
        for (const key of [1, "1"]) {
            const html = page({ resultAnnouncement: { key, text: "Page two" } });
            expect(html).not.toContain("Page two");
            expect(html).toMatch(/<span(?=[^>]*aria-live="polite")(?=[^>]*aria-atomic="true")[^>]*><\/span>/);
        }
    });

    describe("empty state", () => {
        it("shows the empty caption for an external search without searchConfig", () => {
            expect(empty({ hasActiveSearch: true })).toContain("No items");
        });

        it("while loading: the spinner stands over the empty state and the search is enabled", () => {
            const html = empty({ loading: true, onSearch: () => {}, searchConfig: SEARCH });

            expect(html).toContain("bbr-spinner__overlay");
            expect(html).toContain("No items");
            expect(html).not.toMatch(/<input[^>]*disabled/);
        });

        it("at rest without an active search: no spinner, the search is disabled", () => {
            const html = empty({ onSearch: () => {}, searchConfig: SEARCH });

            expect(html).not.toContain("bbr-spinner__overlay");
            expect(html).toMatch(/<input[^>]*disabled/);
        });

        it("at rest with an active search: the search is enabled and the caption names the search", () => {
            const html = empty({ hasActiveSearch: true, onSearch: () => {}, searchConfig: SEARCH });

            expect(html).not.toMatch(/<input[^>]*disabled/);
            expect(html).toContain("Nothing found");
            expect(html).not.toContain("No items");
        });
    });

    describe("without the hook", () => {
        it("renders the table with neither search field nor paginator", () => {
            const html = filled({});

            expect(html).toContain("<tbody>");
            expect(html).toContain("One");
            expect(html).not.toContain("<input");
            expect(html).not.toContain("bbr-paginator");
        });

        it("renders no search field for the search configuration without the handler", () => {
            expect(filled({ searchConfig: SEARCH })).not.toContain("<input");
        });

        it("renders the search field with the handler", () => {
            expect(filled({ searchConfig: SEARCH, onSearch: () => {} })).toContain("<input");
        });

        it("renders no paginator for the pages without the handler", () => {
            expect(filled({ pagesCount: 5, currentPage: 2 })).not.toContain("bbr-paginator");
        });

        it("renders the paginator from the first page when the current one is not given", () => {
            const html = filled({ pagesCount: 5, onPageChange: () => {} });

            expect(html).toContain("bbr-paginator");
            expect(html).toContain('aria-current="page"');
            expect(getPageButtons(html)).toEqual(["1", "2", "3", "4", "5"]);
        });
    });

    describe("table configuration", () => {
        const table = (tableConfig: ComplexTableProps<Row>["tableConfig"]): string => filled({ tableConfig });

        it("the table is full width by default", () => {
            expect(table(undefined)).toContain("is-fullwidth");
        });

        it("fullWidth of the configuration is applied", () => {
            expect(table({ fullWidth: false })).not.toContain("is-fullwidth");
        });

        it("className of the configuration lands on the table next to the class of the table", () => {
            expect(table({ className: "custom-table" })).toMatch(/<table[^>]*class="[^"]*\bbbr-table\b[^"]*\bcustom-table\b/);
        });

        it("the class of the component stays on the table and on the wrapper", () => {
            const html = filled({ className: "outer", tableConfig: { className: "inner" } });

            expect(html.match(/class="[^"]*\bouter\b/g)).toHaveLength(2);
            expect(html.match(/class="[^"]*\binner\b/g)).toHaveLength(1);
        });
    });

    describe("row actions", () => {
        const actions = (ids: Array<string | undefined>): Array<ComplexTableAction> =>
            ids.map((id) => ({ id, name: "pencil", title: "Edit", onClick: () => {} }));

        it("two actions with one icon are told apart by their ids: no complaint about a repeated key", () => {
            const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});

            try {
                const html = filled({ actions: actions(["edit", "duplicate"]) });

                expect(html.match(/bbr-complex-table__row-action/g)).toHaveLength(4);
                expect(consoleError).not.toHaveBeenCalled();
            } finally {
                consoleError.mockRestore();
            }
        });
    });
});
