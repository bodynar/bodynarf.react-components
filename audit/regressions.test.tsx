import { createRef, useState } from "react";
import { act, cleanup, fireEvent, render, renderHook, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { useLocalStorage, useSessionStorage, useComplexTable, useClipboard, usePagination, useMergeRefs } from "../src/hooks";
import AutoComplete from "../src/components/primitives/autoComplete";
import DateInput from "../src/components/primitives/dateInput";
import Text from "../src/components/primitives/text";
import ComplexTable from "../src/components/complexTable";

afterEach(() => {
    cleanup();
    localStorage.clear();
    sessionStorage.clear();
});

it("F1 clears Text after the parent took control after mount", () => {
    const { rerender } = render(<Text />);
    const field = screen.getByRole("textbox") as HTMLInputElement;
    fireEvent.change(field, { target: { value: "draft" } });
    rerender(<Text value="server" />);
    expect(field.value).toBe("server");
    rerender(<Text value={undefined} />);
    expect(field.value).toBe("");
});

it("F2 restores the parent's DateInput value after a rejected edit", () => {
    const accept = vi.fn();
    render(<DateInput value={new Date(2026, 0, 1)} onValueChange={accept} />);
    const field = screen.getByRole("textbox") as HTMLInputElement;
    fireEvent.change(field, { target: { value: "02.01.2026" } });
    fireEvent.blur(field);
    expect(accept).toHaveBeenCalled();
    expect(field.value).toBe("01.01.2026");
});

it("F3 changes the date format when only format changes", () => {
    const date = new Date(2026, 0, 2);
    const { rerender } = render(<DateInput value={date} />);
    rerender(<DateInput value={date} format="MM/dd/yyyy" />);
    expect((screen.getByRole("textbox") as HTMLInputElement).value).toBe("01/02/2026");
});

it("F4 prevents keyboard selection of a result for the previous query", async () => {
    const select = vi.fn();
    const search = vi.fn((q: string) => (q === "a" ? [{ id: "1", label: "Alpha" }] : []));
    render(<AutoComplete onSearch={search} debounce={100} onSelect={select} />);
    const field = screen.getByRole("combobox");
    fireEvent.change(field, { target: { value: "a" } });
    await screen.findByRole("option");
    fireEvent.change(field, { target: { value: "b" } });
    fireEvent.keyDown(field, { key: "ArrowDown" });
    fireEvent.keyDown(field, { key: "Enter" });
    expect(select).not.toHaveBeenCalledWith(expect.objectContaining({ id: "1" }));
});

for (const [name, storage, hook] of [
    ["local", localStorage, useLocalStorage],
    ["session", sessionStorage, useSessionStorage]
] as const) {
    it("S1 reads the new " + name + " key on rerender", () => {
        storage.setItem("a", JSON.stringify("Alice"));
        storage.setItem("b", JSON.stringify("Bob"));
        const { result, rerender } = renderHook((key) => hook(key, ""), { initialProps: "a" });
        rerender("b");
        expect(result.current[0]).toBe("Bob");
    });
}

it("S2 reacts to clear in another tab", () => {
    localStorage.setItem("k", JSON.stringify("old"));
    const { result } = renderHook(() => useLocalStorage("k", ""));
    localStorage.clear();
    act(() => {
        window.dispatchEvent(new StorageEvent("storage", { key: null, storageArea: localStorage }));
    });
    expect(result.current[0]).toBe("");
});

it("R1 detaches the old ref and attaches the replacement", () => {
    const Input = ({ target }: { target: React.Ref<HTMLInputElement> }) => <input ref={useMergeRefs([target])} />;
    const a = createRef<HTMLInputElement>();
    const b = createRef<HTMLInputElement>();
    const { rerender } = render(<Input target={a} />);
    const input = a.current;
    expect(input).not.toBeNull();
    rerender(<Input target={b} />);
    expect([a.current === null, b.current === input]).toEqual([true, true]);
});

it("C1 tolerates a browser with no clipboard API", () => {
    const { result } = renderHook(() => useClipboard());
    expect(navigator.clipboard).toBeUndefined();
    expect(() => result.current.copy("x")).not.toThrow();
});

for (const passSelection of [false, true]) {
    it("T1 keeps both selected rows, explicit selectedRows = " + passSelection, () => {
        function Demo() {
            const { tableProps, selectedRows } = useComplexTable({ totalCount: 2, loadPage: () => Promise.resolve(2) });
            return (
                <>
                    <output>{selectedRows.join(",")}</output>
                    <ComplexTable
                        {...tableProps}
                        {...(passSelection ? { selectedRows } : {})}
                        items={[{ id: "a" }, { id: "b" }]}
                        headings={[{ caption: "ID", name: "id", sortable: false }]}
                        noItemsCaption="-"
                        selectionBarConfig={{ type: "Button list", selectedCountPlaceholder: String, actions: [] }}
                    />
                </>
            );
        }
        const { container } = render(<Demo />);
        const rows = container.querySelectorAll("tbody input");
        fireEvent.click(rows[0]!);
        fireEvent.click(rows[1]!);
        expect(container.querySelector("output")?.textContent).toBe("a,b");
    });
}

it("F10 preserves an uncontrolled draft when a label appears", () => {
    const { rerender } = render(<Text />);
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "draft" } });
    rerender(<Text label={{ caption: "Name" }} />);
    expect((screen.getByRole("textbox") as HTMLInputElement).value).toBe("draft");
});

it("T2 does not report unmount cancellation as a load failure", async () => {
    const onError = vi.fn();
    const { result, unmount } = renderHook(() =>
        useComplexTable({
            totalCount: 60,
            onError,
            loadPage: ({ signal }) =>
                new Promise<number>((_, reject) => {
                    signal?.addEventListener("abort", () => reject(new DOMException("cancelled", "AbortError")));
                })
        })
    );
    act(() => result.current.tableProps.onPageChange!(2));
    unmount();
    await Promise.resolve();
    expect(onError).not.toHaveBeenCalled();
});

it("T3 keeps currentPage within pagesCount after changing pageSize", async () => {
    const { result, rerender } = renderHook(
        (pageSize: number) =>
            useComplexTable({
                totalCount: 60,
                pageSize,
                loadPage: () => Promise.resolve(60)
            }),
        { initialProps: 10 }
    );
    await act(async () => {
        result.current.tableProps.onPageChange!(6);
    });
    expect(result.current.tableProps.currentPage).toBe(6);
    rerender(30);
    expect(result.current.tableProps.currentPage).toBeLessThanOrEqual(2);
});

it("T4 bounds the initial page of a short list", () => {
    const { result } = renderHook(() => usePagination(2, 10, 4));
    expect(result.current[0].currentPage).toBe(1);
});

// Same update order as the example. Compare an API that ignores AbortSignal with a guarded update.
for (const guard of [false, true]) {
    const scenario = guard ? "keeps the latest rows" : "demonstrates the stale write when the loader ignores cancellation";
    it("T6 " + scenario, async () => {
        const resolvers = new Map<number, (row: string) => void>();
        const { result } = renderHook(() => {
            const [row, setRow] = useState("first");
            const { tableProps } = useComplexTable({
                totalCount: 90,
                loadPage: async ({ offset, signal }) => {
                    const item = await new Promise<string>((resolve) => resolvers.set(offset, resolve));
                    if (!guard || !signal?.aborted) setRow(item);
                    return 90;
                }
            });
            return { row, tableProps };
        });
        act(() => result.current.tableProps.onPageChange!(2));
        act(() => result.current.tableProps.onPageChange!(3));
        await act(async () => {
            resolvers.get(60)!("third");
        });
        await act(async () => {
            resolvers.get(30)!("second");
        });
        expect(result.current.tableProps.currentPage).toBe(3);
        expect(result.current.row).toBe(guard ? "third" : "second");
    });
}
