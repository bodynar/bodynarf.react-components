import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { type UseComplexTableOptions, type UseComplexTableResult, useComplexTable } from "./useComplexTable";

const options: UseComplexTableOptions = {
    totalCount: 40,
    loadPage: () => Promise.resolve(40)
};

const renderHook = (hookOptions: UseComplexTableOptions): UseComplexTableResult => {
    let result: UseComplexTableResult | undefined;

    const Probe = (): null => {
        result = useComplexTable(hookOptions);

        return null;
    };

    renderToString(<Probe />);

    return result!;
};

describe("useComplexTable (first render)", () => {
    it("starts at the first page of the given total without a search", () => {
        const { tableProps } = renderHook(options);

        expect(tableProps.pagesCount).toBe(2);
        expect(tableProps.currentPage).toBe(1);
        expect(tableProps.hasActiveSearch).toBe(false);
        expect(tableProps.loading).toBe(false);
        expect(tableProps.currentSortColumn).toBeUndefined();
    });

    it("initialSearch: the table starts with an active search", () => {
        const { tableProps } = renderHook({ ...options, initialSearch: "Alice" });

        expect(tableProps.hasActiveSearch).toBe(true);
    });

    it("pageSize: the amount of pages follows it", () => {
        expect(renderHook({ ...options, pageSize: 40 }).tableProps.pagesCount).toBe(1);
        expect(renderHook({ ...options, pageSize: 15 }).tableProps.pagesCount).toBe(3);
    });

    it("gives an empty selection and the way to clear it", () => {
        const { selectedRows, clearSelection } = renderHook(options);

        expect(selectedRows).toEqual([]);
        expect(typeof clearSelection).toBe("function");
    });
});
