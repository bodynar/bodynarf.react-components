// @vitest-environment jsdom
import { cleanup, fireEvent, renderHook } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";

import { useKeyPress } from "./useKeyPress";

afterEach(cleanup);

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
