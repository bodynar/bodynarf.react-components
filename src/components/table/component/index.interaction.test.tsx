// @vitest-environment jsdom
import type { FC } from "react";
import { cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";

import type { TableSelectionCellProps } from "../types";
import Table from "./index";

const Row: FC<TableSelectionCellProps> = ({ selectionCell }) => (
    <tr>
        {selectionCell}
        <td>Row</td>
    </tr>
);

afterEach(cleanup);

it("toggles all visible rows without disturbing other pages or duplicating keys", () => {
    const change = vi.fn();
    const page = (selectedRows: string[]) => (
        <Table selectable headings={[{ caption: "ID", sortable: false }]} selectedRows={selectedRows} onSelectedRowsChange={change}>
            <Row key="a" />
            <Row key="b" />
        </Table>
    );
    const { container, rerender } = render(page(["off-page", "b"]));
    const header = () => container.querySelector<HTMLInputElement>("thead input")!;
    expect(header().indeterminate).toBe(true);
    fireEvent.click(header());
    expect(change).toHaveBeenLastCalledWith(["off-page", "b", "a"]);
    rerender(page(["off-page", "b", "a"]));
    expect(header().checked).toBe(true);
    fireEvent.click(header());
    expect(change).toHaveBeenLastCalledWith(["off-page"]);
});
