// @vitest-environment jsdom
import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";

import { usePagination } from "./usePagination";

afterEach(cleanup);

it("bounds the initial, requested and resized page, including empty data", () => {
    const { result, rerender } = renderHook(({ length, size }) => usePagination<number>(length, size, 4), {
        initialProps: { length: 3, size: 2 }
    });

    expect(result.current[0].currentPage).toBe(2);
    expect(result.current[1]([1, 2, 3])).toEqual([3]);
    act(() => result.current[0].onPageChange(-1));
    expect(result.current[0].currentPage).toBe(1);
    act(() => result.current[0].onPageChange(9));
    expect(result.current[0].currentPage).toBe(2);
    rerender({ length: 3, size: 3 });
    expect(result.current[0].currentPage).toBe(1);
    rerender({ length: 0, size: 0 });
    expect(result.current[0]).toMatchObject({ currentPage: 1, pagesCount: 0 });
    expect(result.current[1]([])).toEqual([]);
});
