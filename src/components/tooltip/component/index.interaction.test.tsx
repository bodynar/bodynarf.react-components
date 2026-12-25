// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { type ReactElement } from "react";
import { afterEach, describe, expect, it, type Mock, vi } from "vitest";

import Tooltip from "../index";
import { TooltipCloseOn } from "../types";

/**
 * Testing Library waits for a native `setTimeout` after every action of the user and advances the fake clock only
 * through a global named `jest`, which Vitest has none of: the name is lent to the clock of Vitest for this file
 */
(globalThis as { jest?: unknown }).jest = {
    advanceTimersByTime: (ms: number): void => {
        vi.advanceTimersByTime(ms);
    }
};

type TooltipProps = {
    openDelay?: number;
    closeDelay?: number;
    closeOn?: TooltipCloseOn;
    visible?: boolean;
    onToggle: (visible: boolean) => void;
};

/** A tooltip with a hint over a "Save" button; the field after it stands for the rest of the page */
const SaveTooltip = ({ openDelay, closeDelay, closeOn, visible, onToggle }: TooltipProps): ReactElement => (
    <>
        <Tooltip openDelay={openDelay} closeDelay={closeDelay} closeOn={closeOn} visible={visible} onToggle={onToggle}>
            <Tooltip.Target>
                <button type="button">Save</button>
            </Tooltip.Target>
            <Tooltip.Hint>Saves the changes</Tooltip.Hint>
        </Tooltip>
        <input aria-label="After" />
    </>
);

const target = (): HTMLButtonElement => screen.getByRole("button", { name: "Save" }) as HTMLButtonElement;

/** The box of the tooltip: it stays in the DOM while hidden, so only the shown one is found by its role */
const box = (): HTMLElement | null => screen.queryByRole("tooltip");

const shownBox = (): HTMLElement => screen.getByRole("tooltip") as HTMLElement;

const after = (): HTMLInputElement => screen.getByRole("textbox", { name: "After" }) as HTMLInputElement;

/** Id of the box the target names in `aria-describedby` while the box is shown */
const description = (): string | null => target().getAttribute("aria-describedby");

/**
 * The cursor moves from one element to another. user-event leaves `relatedTarget` empty on its mouse events, and
 * React then takes the window for the place the cursor went to: the `mouseout` a browser sends carries both ends
 */
const movePointer = (from: Element, to: Element): void => {
    fireEvent.mouseOut(from, { relatedTarget: to });
};

/** The states the owner was told about, the repeats dropped: the hook reports a value on every call, even an unchanged one */
const reported = (onToggle: Mock<(visible: boolean) => void>): boolean[] => {
    const states = onToggle.mock.calls.map(([visible]) => visible);

    return states.filter((visible, index) => index === 0 || visible !== states[index - 1]);
};

/** The fake clock and a user on it: user-event waits with the clock too */
const setupFakeTimers = (): ReturnType<typeof userEvent.setup> => {
    vi.useFakeTimers();

    return userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
};

/** Moves the fake clock inside `act`, so that the work the timers cause is done when the promise is resolved */
const advance = async (ms: number): Promise<void> => {
    await act(async () => {
        await vi.advanceTimersByTimeAsync(ms);
    });
};

afterEach(() => {
    cleanup();
    vi.useRealTimers();
});

describe("Tooltip (interaction)", () => {
    it("shows the box at once when the cursor comes over the target, and the target names it as its description", async () => {
        const user = setupFakeTimers();
        const onToggle = vi.fn<(visible: boolean) => void>();

        render(<SaveTooltip onToggle={onToggle} />);

        expect(box()).toBeNull();
        expect(description()).toBeNull();

        await user.hover(target());

        expect(box()).not.toBeNull();
        expect(description()).toBe(shownBox().id);
        expect(reported(onToggle)).toEqual([true]);
    });

    it("shows the box once openDelay has passed after the cursor comes over the target", async () => {
        const user = setupFakeTimers();
        const onToggle = vi.fn<(visible: boolean) => void>();

        render(<SaveTooltip openDelay={300} onToggle={onToggle} />);

        await user.hover(target());
        await advance(299);

        expect(box()).toBeNull();
        expect(description()).toBeNull();
        expect(onToggle).not.toHaveBeenCalled();

        await advance(1);

        expect(box()).not.toBeNull();
        expect(description()).toBe(shownBox().id);
        expect(reported(onToggle)).toEqual([true]);
    });

    it("hides the box once closeDelay has passed after the cursor leaves the target, and tells the owner", async () => {
        const user = setupFakeTimers();
        const onToggle = vi.fn<(visible: boolean) => void>();

        render(<SaveTooltip closeDelay={400} onToggle={onToggle} />);

        await user.hover(target());

        expect(box()).not.toBeNull();

        movePointer(target(), after());
        await advance(399);

        expect(box()).not.toBeNull();

        await advance(1);

        expect(box()).toBeNull();
        expect(description()).toBeNull();
        expect(reported(onToggle)).toEqual([true, false]);
    });

    it("hides the box 80 ms after the cursor leaves the target with the default closeDelay", async () => {
        const user = setupFakeTimers();
        const onToggle = vi.fn<(visible: boolean) => void>();

        render(<SaveTooltip onToggle={onToggle} />);

        await user.hover(target());
        movePointer(target(), after());
        await advance(79);

        expect(box()).not.toBeNull();

        await advance(1);

        expect(box()).toBeNull();
        expect(reported(onToggle)).toEqual([true, false]);
    });

    it("keeps the box open when the cursor comes back to the target during the closing delay", async () => {
        const user = setupFakeTimers();
        const onToggle = vi.fn<(visible: boolean) => void>();

        render(<SaveTooltip closeDelay={400} onToggle={onToggle} />);

        await user.hover(target());
        movePointer(target(), after());
        await advance(200);

        movePointer(after(), target());
        await advance(400);

        expect(box()).not.toBeNull();
        expect(onToggle).not.toHaveBeenCalledWith(false);
    });

    it("keeps the box open while the cursor moves from the target into the box", async () => {
        const user = setupFakeTimers();
        const onToggle = vi.fn<(visible: boolean) => void>();

        render(<SaveTooltip closeDelay={200} onToggle={onToggle} />);

        await user.hover(target());
        movePointer(target(), shownBox());
        await advance(500);

        expect(box()).not.toBeNull();
        expect(onToggle).not.toHaveBeenCalledWith(false);
    });

    it("shows the box when the target takes the keyboard focus and hides it 80 ms after the focus leaves the target", async () => {
        const user = setupFakeTimers();
        const onToggle = vi.fn<(visible: boolean) => void>();

        render(<SaveTooltip onToggle={onToggle} />);

        await user.tab();

        expect(document.activeElement).toBe(target());
        expect(box()).not.toBeNull();
        expect(description()).toBe(shownBox().id);

        await user.tab();

        expect(document.activeElement).toBe(after());
        await advance(79);

        expect(box()).not.toBeNull();

        await advance(1);

        expect(box()).toBeNull();
        expect(description()).toBeNull();
        expect(reported(onToggle)).toEqual([true, false]);
    });

    it("hides the box on Escape and tells the owner", async () => {
        const user = setupFakeTimers();
        const onToggle = vi.fn<(visible: boolean) => void>();

        render(<SaveTooltip onToggle={onToggle} />);

        await user.hover(target());
        await user.keyboard("{Escape}");

        expect(box()).toBeNull();
        expect(description()).toBeNull();
        expect(reported(onToggle)).toEqual([true, false]);
    });

    it("follows the visible prop: the cursor over the target reports the open and shows nothing until the owner does", async () => {
        const user = setupFakeTimers();
        const onToggle = vi.fn<(visible: boolean) => void>();

        const { rerender } = render(<SaveTooltip visible={false} onToggle={onToggle} />);

        await user.hover(target());
        await user.tab();

        expect(box()).toBeNull();
        expect(reported(onToggle)).toEqual([true]);

        rerender(<SaveTooltip visible onToggle={onToggle} />);

        expect(box()).not.toBeNull();
        expect(description()).toBe(shownBox().id);
    });

    it("follows the visible prop: the cursor leaving and Escape report the close and leave the box to the owner", async () => {
        const user = setupFakeTimers();
        const onToggle = vi.fn<(visible: boolean) => void>();

        const { rerender } = render(<SaveTooltip visible onToggle={onToggle} />);

        expect(box()).not.toBeNull();

        // The box is shown already: the cursor over the target has nothing to report
        await user.hover(target());

        expect(onToggle).not.toHaveBeenCalled();

        movePointer(target(), after());
        await advance(80);

        expect(box()).not.toBeNull();
        expect(reported(onToggle)).toEqual([false]);

        await user.keyboard("{Escape}");

        expect(box()).not.toBeNull();
        expect(reported(onToggle)).toEqual([false]);

        rerender(<SaveTooltip visible={false} onToggle={onToggle} />);

        expect(box()).toBeNull();
    });

    it("never shows the box by itself with closeOn Manual and no visible: neither the cursor nor the focus opens it", async () => {
        const user = setupFakeTimers();
        const onToggle = vi.fn<(visible: boolean) => void>();

        render(<SaveTooltip closeOn={TooltipCloseOn.Manual} onToggle={onToggle} />);

        await user.hover(target());
        await user.tab();
        await user.keyboard("{Escape}");

        expect(box()).toBeNull();
        expect(onToggle).not.toHaveBeenCalled();
    });
});

it("preserves the host description across visibility changes", () => {
    const renderHint = (visible: boolean): ReactElement => (
        <Tooltip visible={visible}>
            <Tooltip.Target>
                <button type="button" aria-describedby="existing">
                    Save
                </button>
            </Tooltip.Target>
            <Tooltip.Hint>Saves the changes</Tooltip.Hint>
        </Tooltip>
    );
    const { rerender } = render(renderHint(false));
    expect(description()).toBe("existing");
    rerender(renderHint(true));
    expect(description()).toBe(`existing ${shownBox().id}`);
    rerender(renderHint(false));
    expect(description()).toBe("existing");
});
