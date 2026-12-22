// @vitest-environment jsdom
import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";

import { useClipboard } from "./useClipboard";

afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    vi.useRealTimers();
});

it("does not throw when clipboard access is unavailable", () => {
    const { result } = renderHook(() => useClipboard());
    vi.stubGlobal("navigator", {});
    expect(() => result.current.copy("a")).not.toThrow();
});

it("keeps the previous success until its timer expires after a refused copy", async () => {
    vi.useFakeTimers();
    const writeText = vi.fn().mockResolvedValueOnce(undefined).mockRejectedValueOnce(new Error("blocked"));
    const { result } = renderHook(() => useClipboard(100));
    vi.stubGlobal("navigator", { clipboard: { writeText } });
    await act(async () => {
        result.current.copy("a");
        await Promise.resolve();
    });
    expect(result.current.copied).toBe(true);
    await act(async () => {
        result.current.copy("b");
        await Promise.resolve();
    });
    expect(result.current.copied).toBe(true);
    act(() => {
        vi.advanceTimersByTime(100);
    });
    expect(result.current.copied).toBe(false);
});

it.each(["reset", "unmount", "newer copy"])("ignores a success after %s", async (action) => {
    vi.useFakeTimers();
    const deferred = Promise.withResolvers<void>();
    const writeText = vi.fn().mockReturnValueOnce(deferred.promise).mockRejectedValueOnce(new Error("blocked"));
    const { result, unmount } = renderHook(() => useClipboard());
    vi.stubGlobal("navigator", { clipboard: { writeText } });
    act(() => {
        result.current.copy("first");
        if (action === "reset") result.current.reset();
        if (action === "newer copy") result.current.copy("second");
    });
    if (action === "unmount") unmount();
    await act(async () => {
        deferred.resolve();
        await deferred.promise;
    });
    expect(result.current.copied).toBe(false);
    expect(vi.getTimerCount()).toBe(0);
});
