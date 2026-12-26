// @vitest-environment jsdom
import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { useSessionStorage } from "./useSessionStorage";

type Step = { step: number };

const key = "wizard";
const initial: Step = { step: 0 };
const third: Step = { step: 3 };

const record = (): Step | null => JSON.parse(sessionStorage.getItem(key) ?? "null") as Step | null;

afterEach(() => {
    cleanup();
    sessionStorage.clear();
});

describe("useSessionStorage (interaction)", () => {
    it("gives the initial value on a corrupted record instead of throwing in render", () => {
        sessionStorage.setItem(key, "not json");

        const { result } = renderHook(() => useSessionStorage<Step>(key, initial));

        expect(result.current[0]).toBe(initial);
    });

    it("gives the value of the record", () => {
        sessionStorage.setItem(key, JSON.stringify(third));

        const { result } = renderHook(() => useSessionStorage<Step>(key, initial));

        expect(result.current[0]).toEqual(third);
    });

    it("stores the value set by the component", () => {
        const { result } = renderHook(() => useSessionStorage<Step>(key, initial));

        act(() => {
            result.current[1](third);
        });

        expect(result.current[0]).toEqual(third);
        expect(record()).toEqual(third);
    });

    it("removes the record when the value is set to undefined", () => {
        sessionStorage.setItem(key, JSON.stringify(third));
        const { result } = renderHook(() => useSessionStorage<Step | undefined>(key, initial));

        act(() => {
            result.current[1](undefined);
        });

        expect(result.current[0]).toBeUndefined();
        expect(sessionStorage.getItem(key)).toBeNull();
    });
});
