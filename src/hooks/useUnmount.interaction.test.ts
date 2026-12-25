// @vitest-environment jsdom
import { StrictMode } from "react";
import { renderHook } from "@testing-library/react";
import { expect, it, vi } from "vitest";

import { useUnmount } from "./useUnmount";

it("calls only the last cleanup once when a dependency change and unmount share a task", async () => {
    const cleanup = vi.fn();
    const { rerender, unmount } = renderHook((id: number) => useUnmount(() => cleanup(id), [id]), { initialProps: 1, wrapper: StrictMode });
    rerender(2);
    unmount();
    await Promise.resolve();
    expect(cleanup).toHaveBeenCalledExactlyOnceWith(2);
});
