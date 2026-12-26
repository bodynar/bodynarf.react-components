// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, renderHook } from "@testing-library/react";
import { useState } from "react";
import { afterEach, expect, it, vi } from "vitest";

import ComplexTable from "@bbr/components/complexTable";

import { useComplexTable } from "./useComplexTable";

afterEach(cleanup);

it("preserves selection across pages with the spread props alone and clears every page", async () => {
    const { result } = renderHook(() => useComplexTable({ totalCount: 2, pageSize: 1, loadPage: () => Promise.resolve(2) }));
    const table = (id: string) => (
        <ComplexTable
            {...result.current.tableProps}

            items={[{ id }]}
            noItemsCaption="-"
            headings={[{ caption: "ID", name: "id", sortable: false }]}
            selectionBarConfig={{ type: "Button list", selectedCountPlaceholder: String, actions: [] }}
        />
    );
    const { container, rerender } = render(table("a"));
    const checkbox = () => container.querySelector<HTMLInputElement>("tbody input")!;
    fireEvent.click(checkbox());
    await act(async () => {
        result.current.tableProps.onPageChange!(2);
        await Promise.resolve();
    });
    rerender(table("b"));
    fireEvent.click(checkbox());
    expect(result.current.selectedRows).toEqual(["a", "b"]);
    rerender(table("b"));
    expect(checkbox().checked).toBe(true);
    act(() => result.current.clearSelection());
    rerender(table("b"));
    expect(checkbox().checked).toBe(false);
    expect(result.current.selectedRows).toEqual([]);
});

it("guards the row write even when the data source ignores cancellation", async () => {
    const responses = new Map<number, (row: string) => void>();
    const onError = vi.fn();
    const { result } = renderHook(() => {
        const [row, setRow] = useState("first");
        const { tableProps } = useComplexTable({
            totalCount: 90,
            onError,
            loadPage: async ({ offset, signal }) => {
                const item = await new Promise<string>((resolve) => responses.set(offset, resolve));
                signal?.throwIfAborted();
                setRow(item);
                return 90;
            }
        });
        return { row, tableProps };
    });
    act(() => result.current.tableProps.onPageChange!(2));
    act(() => result.current.tableProps.onPageChange!(3));
    await act(async () => {
        responses.get(60)!("third");
        await Promise.resolve();
    });
    await act(async () => {
        responses.get(30)!("second");
        await Promise.resolve();
    });
    expect(result.current.tableProps.currentPage).toBe(3);
    expect(result.current.row).toBe("third");
    expect(onError).not.toHaveBeenCalled();
});

it.each([NaN, Infinity, -1, 0.1, Number.MAX_SAFE_INTEGER + 1])("rejects total %s with no retry", async (total) => {
    const loadPage = vi.fn<() => Promise<number>>().mockResolvedValueOnce(total).mockResolvedValue(60);
    const onError = vi.fn();
    const { result } = renderHook(() => useComplexTable({ totalCount: 60, loadPage, onError }));
    await act(async () => {
        result.current.tableProps.onPageChange!(2);
        await Promise.resolve();
    });
    expect(loadPage).toHaveBeenCalledTimes(1);
    expect(result.current.error).toBeInstanceOf(RangeError);
    expect(onError).toHaveBeenCalledWith(result.current.error);
    expect(result.current.tableProps.loading).toBe(false);
    expect(result.current.tableProps.currentPage).toBe(1);
});

it.each([0, NaN, Infinity, -1, 0.5])("never sends an invalid page size %s", async (pageSize) => {
    const loadPage = vi.fn(() => Promise.resolve(60));
    const { result } = renderHook(() => useComplexTable({ totalCount: 60, pageSize, loadPage }));
    await act(async () => {
        result.current.tableProps.onPageChange!(1);
        await Promise.resolve();
    });
    expect(loadPage).not.toHaveBeenCalled();
    expect(result.current.error).toBeInstanceOf(RangeError);
});

it("limits retries when the last page keeps shrinking", async () => {
    const loadPage = vi.fn<() => Promise<number>>().mockResolvedValueOnce(60).mockResolvedValue(0);
    const { result } = renderHook(() => useComplexTable({ totalCount: 90, loadPage }));
    await act(async () => {
        result.current.tableProps.onPageChange!(3);
        await Promise.resolve();
    });
    expect(loadPage).toHaveBeenCalledTimes(2);
    expect(loadPage).toHaveBeenLastCalledWith(expect.objectContaining({ offset: 30 }));
    expect(result.current.error).toBeInstanceOf(RangeError);
});

it("reloads the last valid page at the new size and ignores unmount cancellation", async () => {
    const onError = vi.fn();
    const loadPage = vi
        .fn<import("./useComplexTable").UseComplexTableOptions["loadPage"]>()
        .mockResolvedValueOnce(60)
        .mockImplementation(
            ({ signal }) =>
                new Promise<number>((_, reject) => {
                    signal?.addEventListener("abort", () => reject(new DOMException("cancelled", "AbortError")));
                })
        );
    const { result, rerender, unmount } = renderHook(
        (pageSize: number) => useComplexTable({ totalCount: 60, pageSize, loadPage, onError }),
        { initialProps: 10 }
    );
    await act(async () => {
        result.current.tableProps.onPageChange!(6);
        await Promise.resolve();
    });
    rerender(30);
    expect(result.current.tableProps.currentPage).toBe(2);
    expect(loadPage).toHaveBeenLastCalledWith(expect.objectContaining({ offset: 30, limit: 30 }));
    unmount();
    await Promise.resolve();
    expect(loadPage.mock.calls[1]?.[0].signal?.aborted).toBe(true);
    expect(onError).not.toHaveBeenCalled();
});
