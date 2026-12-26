// @vitest-environment jsdom
import { cleanup, fireEvent, renderHook } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";

import { useKeyPress } from "./useKeyPress";

afterEach(cleanup);

it("clears held keys only when the document becomes hidden", () => {
    const hidden = vi.spyOn(document, "hidden", "get").mockReturnValue(false);
    try {
        const { result } = renderHook(() => useKeyPress("a"));
        fireEvent.keyDown(window, { key: "a" });
        fireEvent(document, new Event("visibilitychange"));
        expect(result.current).toBe(true);
        hidden.mockReturnValue(true);
        fireEvent(document, new Event("visibilitychange"));
        expect(result.current).toBe(false);
    } finally {
        hidden.mockRestore();
    }
});

it("tracks the requested key across target changes, key releases and window blur", () => {
    const { result, rerender } = renderHook((key: string) => useKeyPress(key), { initialProps: "a" });

    fireEvent.keyDown(window, { key: "a" });
    expect(result.current).toBe(true);
    rerender("b");
    expect(result.current).toBe(false);
    fireEvent.keyUp(window, { key: "a" });
    rerender("a");
    expect(result.current).toBe(false);

    fireEvent.keyDown(window, { key: "a" });
    fireEvent.keyUp(window, { key: "b" });
    expect(result.current).toBe(true);
    fireEvent.blur(window);
    expect(result.current).toBe(false);
});

it("remembers a held target while a second target is pressed and released", () => {
    const { result, rerender } = renderHook((key: string) => useKeyPress(key), { initialProps: "a" });
    fireEvent.keyDown(window, { key: "a" });
    rerender("b");
    expect(result.current).toBe(false);
    fireEvent.keyDown(window, { key: "b" });
    expect(result.current).toBe(true);
    fireEvent.keyUp(window, { key: "b" });
    expect(result.current).toBe(false);
    rerender("a");
    expect(result.current).toBe(true);
    fireEvent.blur(window);
    expect(result.current).toBe(false);
});

it("recognizes an already held key and releases it even when its character changes", () => {
    const { result, rerender } = renderHook((key: string) => useKeyPress(key), { initialProps: "b" });
    fireEvent.keyDown(window, { code: "KeyA", key: "a" });
    rerender("a");
    expect(result.current).toBe(true);
    fireEvent.keyUp(window, { code: "KeyA", key: "A" });
    expect(result.current).toBe(false);
});

it("tracks both Shift keys independently and clears them on pagehide", () => {
    const { result } = renderHook(() => useKeyPress("Shift"));
    fireEvent.keyDown(window, { code: "ShiftLeft", key: "Shift" });
    fireEvent.keyDown(window, { code: "ShiftRight", key: "Shift" });
    fireEvent.keyUp(window, { code: "ShiftLeft", key: "Shift" });
    expect(result.current).toBe(true);
    fireEvent(window, new Event("pagehide"));
    expect(result.current).toBe(false);
});

it("unsubscribes every keyboard and page listener on unmount", () => {
    const add = vi.spyOn(window, "addEventListener");
    const remove = vi.spyOn(window, "removeEventListener");
    const addDocument = vi.spyOn(document, "addEventListener");
    const removeDocument = vi.spyOn(document, "removeEventListener");
    try {
        const { unmount } = renderHook(() => useKeyPress("Enter"));
        unmount();
        for (const type of ["keydown", "keyup", "blur", "pagehide"]) {
            const listener = add.mock.calls.find(([name]) => name === type)?.[1];
            expect(listener).toBeTypeOf("function");
            expect(remove).toHaveBeenCalledWith(type, listener);
        }
        const visibility = addDocument.mock.calls.find(([name]) => name === "visibilitychange")?.[1];
        expect(visibility).toBeTypeOf("function");
        expect(removeDocument).toHaveBeenCalledWith("visibilitychange", visibility);
    } finally {
        vi.restoreAllMocks();
    }
});
