// @vitest-environment jsdom
import { type FC, StrictMode } from "react";
import { act, cleanup, render, renderHook, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";

import { useFocus } from "./useFocus";

/** A field whose `data-focused` repeats the state of the hook, followed by another field in the Tab order */
const Fields: FC = () => {
    const [ref, focused] = useFocus<HTMLInputElement>();

    return (
        <>
            <input ref={ref} aria-label="Name" data-focused={focused} />
            <input aria-label="After" />
        </>
    );
};

const name = (): HTMLInputElement => screen.getByRole("textbox", { name: "Name" }) as HTMLInputElement;

const isFocused = (): string => name().getAttribute("data-focused") ?? "";

afterEach(() => {
    cleanup();
    document.body.replaceChildren();
});

describe("useFocus (interaction)", () => {
    it("follows the focus of its element in StrictMode: the remount after the mount leaves the element with its listeners", async () => {
        const user = userEvent.setup();

        render(
            <StrictMode>
                <Fields />
            </StrictMode>
        );

        expect(isFocused()).toBe("false");

        await user.click(name());

        expect(isFocused()).toBe("true");

        await user.tab();

        expect(document.activeElement).toBe(screen.getByRole("textbox", { name: "After" }));
        expect(isFocused()).toBe("false");

        await user.tab({ shift: true });

        expect(isFocused()).toBe("true");
    });

    it("moves the listeners to the element the ref is attached to next, and takes them away with it", () => {
        const first = document.createElement("input");
        const second = document.createElement("input");

        document.body.append(first, second);

        const { result } = renderHook(() => useFocus<HTMLInputElement>());
        const [ref, focused] = result.current;

        expect(focused).toBe(false);

        act(() => ref(first));
        act(() => first.focus());

        expect(result.current[1]).toBe(true);

        act(() => second.focus());

        expect(result.current[1]).toBe(false);

        act(() => ref(second));
        act(() => first.focus());

        expect(result.current[1]).toBe(false);

        act(() => second.focus());

        expect(result.current[1]).toBe(true);

        act(() => ref(null));
        act(() => first.focus());

        expect(result.current[1]).toBe(false);
    });
});
