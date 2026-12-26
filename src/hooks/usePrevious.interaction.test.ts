// @vitest-environment jsdom
import { StrictMode } from "react";
import { renderHook } from "@testing-library/react";
import { expect, it } from "vitest";

import { usePrevious } from "./usePrevious";

it("returns the previous render even when the value repeats", () => {
    const { result, rerender } = renderHook((value: number) => usePrevious(value), { initialProps: 1, wrapper: StrictMode });
    expect(result.current).toBeUndefined();
    rerender(2);
    expect(result.current).toBe(1);
    rerender(2);
    expect(result.current).toBe(2);
});
