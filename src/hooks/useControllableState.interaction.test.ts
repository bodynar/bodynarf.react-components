// @vitest-environment jsdom
import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { useControllableState } from "./useControllableState";

afterEach(cleanup);

describe("useControllableState (interaction)", () => {
    it("starts from defaultValue and keeps the value inside when there is no value prop, reporting every change", () => {
        const onValueChange = vi.fn<(value: string) => void>();

        const { result } = renderHook(() => useControllableState<string>({ defaultValue: "a", onValueChange }));

        expect(result.current[0]).toBe("a");

        act(() => {
            result.current[1]("b");
        });

        expect(result.current[0]).toBe("b");
        expect(onValueChange.mock.calls).toEqual([["b"]]);
    });

    it("starts from undefined without defaultValue", () => {
        const { result } = renderHook(() => useControllableState<string>({}));

        expect(result.current[0]).toBeUndefined();
    });

    it("follows the value prop while it is set: the setter reports the change and keeps nothing inside", () => {
        const onValueChange = vi.fn<(value: string) => void>();

        const { result, rerender } = renderHook(
            (props: { value?: string }) => useControllableState<string>({ value: props.value, onValueChange }),
            { initialProps: { value: "x" } }
        );

        expect(result.current[0]).toBe("x");

        act(() => {
            result.current[1]("y");
        });

        // The owner has not changed the prop: the shown value stays
        expect(result.current[0]).toBe("x");
        expect(onValueChange.mock.calls).toEqual([["y"]]);

        rerender({ value: "z" });

        expect(result.current[0]).toBe("z");
    });

    it("stays controlled once the value prop is gone: the shown value is empty, and the setter keeps nothing inside", () => {
        const onValueChange = vi.fn<(value: string) => void>();

        const { result, rerender } = renderHook(
            (props: { value?: string }) => useControllableState<string>({ value: props.value, onValueChange }),
            { initialProps: { value: "x" as string | undefined } }
        );

        rerender({ value: undefined });

        expect(result.current[0]).toBeUndefined();

        act(() => {
            result.current[1]("y");
        });

        expect(result.current[0]).toBeUndefined();
        expect(onValueChange.mock.calls).toEqual([["y"]]);
    });

    it("reads defaultValue once, on mount: a later one changes nothing", () => {
        const { result, rerender } = renderHook(
            (props: { defaultValue: string }) => useControllableState<string>({ defaultValue: props.defaultValue }),
            { initialProps: { defaultValue: "a" } }
        );

        rerender({ defaultValue: "b" });

        expect(result.current[0]).toBe("a");
    });

    it("reports to the handler that was passed last", () => {
        const first = vi.fn<(value: string) => void>();
        const second = vi.fn<(value: string) => void>();

        const { result, rerender } = renderHook(
            (props: { onValueChange: (value: string) => void }) =>
                useControllableState<string>({ defaultValue: "a", onValueChange: props.onValueChange }),
            { initialProps: { onValueChange: first } }
        );

        rerender({ onValueChange: second });

        act(() => {
            result.current[1]("b");
        });

        expect(first).not.toHaveBeenCalled();
        expect(second).toHaveBeenCalledExactlyOnceWith("b");
    });
});

it("stores function values without invoking them as initializers or updaters", () => {
    const first = vi.fn();
    const second = vi.fn();
    const { result } = renderHook(() => useControllableState({ defaultValue: first }));
    expect(result.current[0]).toBe(first);
    act(() => result.current[1](second));
    expect(result.current[0]).toBe(second);
    expect(first).not.toHaveBeenCalled();
    expect(second).not.toHaveBeenCalled();
});
