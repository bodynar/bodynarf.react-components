// @vitest-environment jsdom
import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { useLocalStorage } from "./useLocalStorage";

type Settings = { theme: string };

const key = "settings";
const initial: Settings = { theme: "light" };
const dark: Settings = { theme: "dark" };

const record = (): Settings | null => JSON.parse(localStorage.getItem(key) ?? "null") as Settings | null;

afterEach(() => {
    cleanup();
    localStorage.clear();
});

describe("useLocalStorage (interaction)", () => {
    it("gives the initial value on a corrupted record instead of throwing in render", () => {
        localStorage.setItem(key, "{not json");

        const { result } = renderHook(() => useLocalStorage<Settings>(key, initial));

        expect(result.current[0]).toBe(initial);
    });

    it("gives the value of the record", () => {
        localStorage.setItem(key, JSON.stringify(dark));

        const { result } = renderHook(() => useLocalStorage<Settings>(key, initial));

        expect(result.current[0]).toEqual(dark);
    });

    it("stores the value set by the component", () => {
        const { result } = renderHook(() => useLocalStorage<Settings>(key, initial));

        act(() => {
            result.current[1](dark);
        });

        expect(result.current[0]).toEqual(dark);
        expect(record()).toEqual(dark);
    });

    it("removes the record when the value is set to undefined", () => {
        localStorage.setItem(key, JSON.stringify(dark));
        const { result } = renderHook(() => useLocalStorage<Settings | undefined>(key, initial));

        act(() => {
            result.current[1](undefined);
        });

        expect(result.current[0]).toBeUndefined();
        expect(localStorage.getItem(key)).toBeNull();
    });

    it("picks up a record changed in another tab", () => {
        const { result } = renderHook(() => useLocalStorage<Settings>(key, initial));

        // Another tab of the application writes to the storage: the browser announces it with a `storage` event
        localStorage.setItem(key, JSON.stringify(dark));
        act(() => {
            window.dispatchEvent(new StorageEvent("storage", { key, storageArea: localStorage }));
        });

        expect(result.current[0]).toEqual(dark);
    });
});
