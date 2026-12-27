import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import type { TableHeading, TableProps, TableSelectionCellProps } from "../types";
import Table from "./index";

const HEADINGS: Array<TableHeading> = [{ caption: "Name", sortable: false }];

// A row of a selectable table renders the checkbox cell that the table hands to it
const Row = ({ selectionCell }: TableSelectionCellProps) => (
    <tr>
        {selectionCell}
        <td>One</td>
    </tr>
);

const render = (props: Partial<TableProps>): string =>
    renderToString(
        <Table {...props} headings={HEADINGS}>
            <Row key="1" />
        </Table>
    );

const getCheckboxAttributes = (html: string): Array<string> =>
    Array.from(html.matchAll(/<input[^>]*type="checkbox"[^>]*>/g), ([input]) => input);

describe("Table (server render)", () => {
    it("keeps normal density implicit and adds only the narrow modifier on request", () => {
        expect(render({})).toContain('<table class="bbr-table table">');
        expect(render({ narrow: false })).toBe(render({}));
        expect(render({ narrow: true, hoverable: true })).toContain('<table class="bbr-table table is-hoverable is-narrow">');
    });

    describe("checkboxes of the selection column", () => {
        it("take the accessible name from the configuration: the header and the rows have their own", () => {
            const html = render({
                selectable: true,
                headerCheckBoxConfig: { ariaLabel: "Select all rows" },
                rowCheckBoxConfig: { ariaLabel: "Select the row" }
            });
            const checkboxes = getCheckboxAttributes(html);

            expect(checkboxes).toHaveLength(2);
            expect(checkboxes[0]).toContain('aria-label="Select all rows"');
            expect(checkboxes[1]).toContain('aria-label="Select the row"');
        });

        it("take the form name from the configuration", () => {
            const html = render({ selectable: true, headerCheckBoxConfig: { name: "all" }, rowCheckBoxConfig: { name: "row" } });
            const names = getCheckboxAttributes(html).map((input) => input.match(/ name="([^"]*)"/)?.[1]);

            expect(names).toEqual(["all", "row"]);
        });

        it("are named by the generated id without the configuration", () => {
            const names = getCheckboxAttributes(render({ selectable: true })).map((input) => input.match(/ name="([^"]*)"/)?.[1]);

            expect(names).toHaveLength(2);
            expect(names.every((name) => name !== undefined && name.length > 0)).toBe(true);
        });

        it("are not rendered without the selection", () => {
            expect(getCheckboxAttributes(render({}))).toEqual([]);
        });

        it("does not warn about a single unkeyed row when selection is disabled", () => {
            const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
            try {
                renderToString(
                    <Table headings={HEADINGS}>
                        <Row />
                    </Table>
                );
                expect(warn).not.toHaveBeenCalled();
            } finally {
                warn.mockRestore();
            }
        });

        it("warns in development about a row without a key and leaves it without the checkbox", () => {
            const warn = vi.spyOn(console, "warn").mockImplementation(() => {});

            // The row is valid for the type system: the table sees the missing key at runtime only
            const html = renderToString(
                <Table headings={HEADINGS} selectable>
                    <Row />
                </Table>
            );

            expect(warn).toHaveBeenCalledWith("[Table] A selectable row is missing a `key` prop and will be excluded from selection.");
            expect(html).toContain("<td>One</td>");
            expect(getCheckboxAttributes(html)).toHaveLength(1);

            warn.mockRestore();
        });
    });
});
