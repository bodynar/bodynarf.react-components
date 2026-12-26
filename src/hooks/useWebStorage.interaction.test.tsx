// @vitest-environment jsdom
import type { FC } from "react";
import { act, cleanup, render, renderHook } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { afterEach, expect, it, vi } from "vitest";

import { useLocalStorage } from "./useLocalStorage";
import { useSessionStorage } from "./useSessionStorage";

afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    localStorage.clear();
    sessionStorage.clear();
});

for (const [kind, storage, useStorage] of [
    ["local", localStorage, useLocalStorage],
    ["session", sessionStorage, useSessionStorage]
] as const) {
    it(`reads a new ${kind} key without leaking stale writes and handles clear`, () => {
        storage.setItem("a", JSON.stringify("Alice"));
        storage.setItem("b", JSON.stringify("Bob"));
        const { result, rerender } = renderHook((key) => useStorage(key, "empty"), { initialProps: "a" });
        const oldSetter = result.current[1];

        rerender("b");
        expect(result.current[0]).toBe("Bob");
        act(() => oldSetter("updated"));
        expect(result.current[0]).toBe("Bob");
        expect(storage.getItem("b")).toBe(JSON.stringify("Bob"));
        storage.clear();
        act(() => {
            window.dispatchEvent(new StorageEvent("storage", { key: null, storageArea: storage }));
        });
        expect(result.current[0]).toBe("empty");
    });
}

it("keeps local edits in memory when the browser blocks storage", () => {
    vi.spyOn(window, "localStorage", "get").mockImplementation(() => {
        throw new DOMException("blocked", "SecurityError");
    });
    const { result } = renderHook(() => useLocalStorage("key", "empty"));
    act(() => result.current[1]("edit"));
    expect(result.current[0]).toBe("edit");
});

it("retains a non-serializable edit in memory without destroying a valid record", () => {
    vi.spyOn(console, "warn").mockImplementation(() => undefined);
    localStorage.setItem("key", "42");
    const { result } = renderHook(() => useLocalStorage<unknown>("key", 0));
    act(() => result.current[1](1n));
    expect(result.current[0]).toBe(1n);
    expect(localStorage.getItem("key")).toBe("42");
});

it("hydrates the server fallback before showing an existing browser value", () => {
    const Profile: FC = () => {
        const [name] = useLocalStorage("user", "guest");
        return <span>{name}</span>;
    };
    localStorage.setItem("user", JSON.stringify("Alice"));
    const container = document.body.appendChild(document.createElement("div"));
    container.innerHTML = renderToString(<Profile />);
    const original = container.firstChild;
    expect(container.textContent).toBe("guest");
    render(<Profile />, { container, hydrate: true });
    expect(container.firstChild).toBe(original);
    expect(container.textContent).toBe("Alice");
});
