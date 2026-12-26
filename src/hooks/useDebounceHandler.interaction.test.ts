// @vitest-environment jsdom
import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";

import { useDebounceHandler } from "./useDebounceHandler";

afterEach(() => {
    cleanup();
    vi.useRealTimers();
});

it("skips cooldown even for a rejection with no reason and cancels pending cooldown on unmount", async () => {
    vi.useFakeTimers();
    const handler = vi.fn<() => Promise<void>>().mockRejectedValueOnce(undefined).mockResolvedValue(undefined);
    const { result, unmount } = renderHook(() => useDebounceHandler(handler, 5000));
    await act(async () => {
        result.current[1]();
        await Promise.resolve();
    });
    expect(result.current[0]).toBe(true);
    await act(async () => {
        result.current[1]();
        await Promise.resolve();
    });
    expect(result.current[0]).toBe(false);
    expect(vi.getTimerCount()).toBe(1);
    unmount();
    expect(vi.getTimerCount()).toBe(0);
});
