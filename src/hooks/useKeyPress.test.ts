// @vitest-environment jsdom
import { cleanup, fireEvent, renderHook } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";

import { useKeyPress } from "./useKeyPress";

afterEach(cleanup);

it.each([
    ["KeyA", ""],
    ["", "KeyA"]
])("releases a key with inconsistent codes '%s' and '%s'", (down, up) => {
    const { result } = renderHook(() => useKeyPress("a"));
    fireEvent.keyDown(window, { code: down, key: "a" });
    expect(result.current).toBe(true);
    fireEvent.keyUp(window, { code: up, key: "a" });
    expect(result.current).toBe(false);
});

it.each([
    ["KeyA", ""],
    ["", "KeyA"],
    ["", ""]
])("handles a case change with codes '%s' and '%s'", (down, up) => {
    const { result } = renderHook(() => useKeyPress("a"));
    fireEvent.keyDown(window, { code: down, key: "a" });
    expect(result.current).toBe(true);
    fireEvent.keyDown(window, { code: "ShiftLeft", key: "Shift" });
    expect(result.current).toBe(true);
    fireEvent.keyUp(window, { code: up, key: "A" });
    expect(result.current).toBe(false);
});

it.each(["", "ShiftLeft", "ShiftRight"])("counts an anonymous Shift release followed by '%s'", (code) => {
    const { result } = renderHook(() => useKeyPress("Shift"));
    fireEvent.keyDown(window, { code: "ShiftLeft", key: "Shift" });
    fireEvent.keyDown(window, { code: "ShiftRight", key: "Shift" });
    fireEvent.keyUp(window, { key: "Shift" });
    expect(result.current).toBe(true);
    fireEvent.keyUp(window, { code, key: "Shift" });
    expect(result.current).toBe(false);
});

it("keeps the other Shift held when the released side is pressed again", () => {
    const { result } = renderHook(() => useKeyPress("Shift"));
    fireEvent.keyDown(window, { code: "ShiftLeft", key: "Shift" });
    fireEvent.keyDown(window, { code: "ShiftRight", key: "Shift" });
    fireEvent.keyUp(window, { key: "Shift" });
    fireEvent.keyDown(window, { code: "ShiftLeft", key: "Shift" });
    fireEvent.keyUp(window, { code: "ShiftLeft", key: "Shift" });
    expect(result.current).toBe(true);
    fireEvent.keyUp(window, { code: "ShiftRight", key: "Shift" });
    expect(result.current).toBe(false);
});

it.each(["Shift", "Control", "Alt", "Meta"])("releases %s when the browser omits the side on keyup", (key) => {
    const { result } = renderHook(() => useKeyPress(key));
    fireEvent.keyDown(window, { key, location: KeyboardEvent.DOM_KEY_LOCATION_LEFT });
    expect(result.current).toBe(true);
    fireEvent.keyUp(window, { key, location: KeyboardEvent.DOM_KEY_LOCATION_STANDARD });
    expect(result.current).toBe(false);
});

it("uses the key location when neither Shift has a code", () => {
    const { result } = renderHook(() => useKeyPress("Shift"));
    fireEvent.keyDown(window, { key: "Shift", location: 1 });
    fireEvent.keyDown(window, { key: "Shift", location: 2 });
    fireEvent.keyUp(window, { key: "Shift", location: 2 });
    expect(result.current).toBe(true);
    fireEvent.keyUp(window, { key: "Shift", location: 1 });
    expect(result.current).toBe(false);
});

it.each([
    [0, 3],
    [3, 0]
])("keeps Enter at location %i held after a release at %i without a code", (location, other) => {
    const { result } = renderHook(() => useKeyPress("Enter"));
    fireEvent.keyDown(window, { key: "Enter", location, code: location === 0 ? "Enter" : "NumpadEnter" });
    fireEvent.keyUp(window, { key: "Enter", location: other });
    expect(result.current).toBe(true);
    fireEvent.keyUp(window, { key: "Enter", location });
    expect(result.current).toBe(false);
});

it.each([
    ["KeyA", ""],
    ["", "KeyA"]
])("counts two keydowns with codes '%s' and '%s' at the same location once", (first, second) => {
    const { result } = renderHook(() => useKeyPress("a"));
    fireEvent.keyDown(window, { key: "a", code: first });
    fireEvent.keyDown(window, { key: "a", code: second });
    expect(result.current).toBe(true);
    fireEvent.keyUp(window, { key: "a", code: "KeyA" });
    expect(result.current).toBe(false);
});

it("tracks the original character exactly while Shift changes the release character", () => {
    const { result } = renderHook(() => [useKeyPress("a"), useKeyPress("A")]);
    fireEvent.keyDown(window, { key: "a" });
    fireEvent.keyDown(window, { key: "Shift" });
    expect(result.current).toEqual([true, false]);
    fireEvent.keyUp(window, { key: "A" });
    expect(result.current).toEqual([false, false]);
});

it("does not release Enter on an unrelated numpad keyup", () => {
    const { result } = renderHook(() => useKeyPress("Enter"));
    fireEvent.keyDown(window, { code: "Enter", key: "Enter" });
    fireEvent.keyUp(window, { code: "NumpadEnter", key: "Enter" });
    expect(result.current).toBe(true);
    fireEvent.keyUp(window, { code: "Enter", key: "Enter" });
    expect(result.current).toBe(false);
});

it("tracks keys even if a child stops propagation", () => {
    const { result } = renderHook(() => useKeyPress("a"));
    const stop = (event: KeyboardEvent): void => event.stopPropagation();
    document.body.addEventListener("keydown", stop);
    document.body.addEventListener("keyup", stop);
    try {
        fireEvent.keyDown(document.body, { key: "a" });
        expect(result.current).toBe(true);
        fireEvent.keyUp(document.body, { key: "a" });
        expect(result.current).toBe(false);
    } finally {
        document.body.removeEventListener("keydown", stop);
        document.body.removeEventListener("keyup", stop);
    }
});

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

it("does not restore a released key on auto-repeat after focus loss", () => {
    const { result } = renderHook(() => useKeyPress("a"));
    fireEvent.keyDown(window, { code: "KeyA", key: "a" });
    fireEvent.blur(window);
    fireEvent.keyDown(window, { code: "KeyA", key: "a", repeat: true });
    expect(result.current).toBe(false);
    fireEvent.keyUp(window, { code: "KeyA", key: "a" });
    fireEvent.keyDown(window, { code: "KeyA", key: "a" });
    expect(result.current).toBe(true);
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
            const listeners = add.mock.calls.filter(([name]) => name === type);
            expect(listeners).toHaveLength(1);
            expect(remove.mock.calls.filter(([name]) => name === type)).toEqual(listeners);
        }
        const visibility = addDocument.mock.calls.filter(([name]) => name === "visibilitychange");
        expect(visibility).toHaveLength(1);
        expect(removeDocument.mock.calls.filter(([name]) => name === "visibilitychange")).toEqual(visibility);
    } finally {
        add.mockRestore();
        remove.mockRestore();
        addDocument.mockRestore();
        removeDocument.mockRestore();
    }
});
