// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { type ReactElement } from "react";
import { afterEach, describe, expect, it, type Mock, vi } from "vitest";

import Popover, { PopoverTriggerType } from "../index";

/**
 * Testing Library waits for a native `setTimeout` after every action of the user and advances the fake clock only
 * through a global named `jest`, which Vitest has none of: the name is lent to the clock of Vitest for this file
 */
(globalThis as { jest?: unknown }).jest = {
    advanceTimersByTime: (ms: number): void => {
        vi.advanceTimersByTime(ms);
    }
};

type DelayProps = {
    openDelay?: number;
    closeDelay?: number;
    onToggle: (visible: boolean) => void;
};

type ClickProps = {
    visible?: boolean;
    hideOnOuterClick?: boolean;
    onToggle: (visible: boolean) => void;
};

/** A popover over an "Open" button with a button and a field in its panel; the field after it stands for the rest of the page */
const HoverPopover = ({ openDelay, closeDelay, onToggle }: DelayProps): ReactElement => (
    <>
        <Popover trigger={PopoverTriggerType.Hover} onToggle={onToggle} openDelay={openDelay} closeDelay={closeDelay}>
            <Popover.Trigger>
                <button type="button">Open</button>
            </Popover.Trigger>
            <Popover.Content>
                <button type="button">Inside</button>
                <input aria-label="Note" />
            </Popover.Content>
        </Popover>
        <input aria-label="After" />
    </>
);

/** The same popover opened by a click on the trigger */
const ClickPopover = ({ visible, hideOnOuterClick, onToggle }: ClickProps): ReactElement => (
    <>
        <Popover visible={visible} onToggle={onToggle} hideOnOuterClick={hideOnOuterClick}>
            <Popover.Trigger>
                <button type="button">Open</button>
            </Popover.Trigger>
            <Popover.Content>
                <button type="button">Inside</button>
                <input aria-label="Note" />
            </Popover.Content>
        </Popover>
        <input aria-label="After" />
    </>
);

const trigger = (): HTMLButtonElement => screen.getByRole("button", { name: "Open" }) as HTMLButtonElement;

/** The button inside the panel: it is rendered only while the panel is open */
const inside = (): HTMLButtonElement | null => screen.queryByRole("button", { name: "Inside" }) as HTMLButtonElement | null;

const insideButton = (): HTMLButtonElement => screen.getByRole("button", { name: "Inside" }) as HTMLButtonElement;

const note = (): HTMLInputElement => screen.getByRole("textbox", { name: "Note" }) as HTMLInputElement;

const after = (): HTMLInputElement => screen.getByRole("textbox", { name: "After" }) as HTMLInputElement;

const isExpanded = (): string | null => trigger().getAttribute("aria-expanded");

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

describe("Popover, trigger: hover (interaction)", () => {
    it("opens the panel once openDelay has passed after the cursor comes to the trigger, and tells the owner", async () => {
        const user = setupFakeTimers();
        const onToggle = vi.fn<(visible: boolean) => void>();

        render(<HoverPopover openDelay={300} onToggle={onToggle} />);

        await user.hover(trigger());
        await advance(299);

        expect(inside()).toBeNull();
        expect(isExpanded()).toBe("false");
        expect(onToggle).not.toHaveBeenCalled();

        await advance(1);

        expect(inside()).not.toBeNull();
        expect(isExpanded()).toBe("true");
        expect(reported(onToggle)).toEqual([true]);
    });

    it("closes the panel once closeDelay has passed after the cursor leaves the trigger, and tells the owner", async () => {
        const user = setupFakeTimers();
        const onToggle = vi.fn<(visible: boolean) => void>();

        render(<HoverPopover closeDelay={400} onToggle={onToggle} />);

        // Without an open delay the panel opens at once
        await user.hover(trigger());

        expect(inside()).not.toBeNull();

        movePointer(trigger(), after());
        await advance(399);

        expect(inside()).not.toBeNull();

        await advance(1);

        expect(inside()).toBeNull();
        expect(isExpanded()).toBe("false");
        expect(reported(onToggle)).toEqual([true, false]);
    });

    it("keeps the panel open when the cursor comes back to the trigger during the closing delay", async () => {
        const user = setupFakeTimers();
        const onToggle = vi.fn<(visible: boolean) => void>();

        render(<HoverPopover closeDelay={400} onToggle={onToggle} />);

        await user.hover(trigger());
        movePointer(trigger(), after());
        await advance(200);

        movePointer(after(), trigger());
        await advance(400);

        expect(inside()).not.toBeNull();
        expect(onToggle).not.toHaveBeenCalledWith(false);
    });

    it("keeps the panel open while the cursor moves from the trigger into the panel", async () => {
        const user = setupFakeTimers();
        const onToggle = vi.fn<(visible: boolean) => void>();

        render(<HoverPopover closeDelay={200} onToggle={onToggle} />);

        await user.hover(trigger());
        movePointer(trigger(), insideButton());
        await advance(500);

        expect(inside()).not.toBeNull();
        expect(onToggle).not.toHaveBeenCalledWith(false);
    });

    it("closes the panel no sooner than in 100 ms after the cursor leaves, even with closeDelay at zero", async () => {
        const user = setupFakeTimers();
        const onToggle = vi.fn<(visible: boolean) => void>();

        render(<HoverPopover closeDelay={0} onToggle={onToggle} />);

        await user.hover(trigger());
        movePointer(trigger(), after());
        await advance(99);

        expect(inside()).not.toBeNull();

        await advance(1);

        expect(inside()).toBeNull();
        expect(reported(onToggle)).toEqual([true, false]);
    });

    it("opens the panel when the trigger takes the keyboard focus and closes it after the focus leaves it", async () => {
        const user = setupFakeTimers();
        const onToggle = vi.fn<(visible: boolean) => void>();

        render(<HoverPopover onToggle={onToggle} />);

        await user.tab();

        expect(document.activeElement).toBe(trigger());
        expect(inside()).not.toBeNull();

        await user.tab();

        expect(document.activeElement).toBe(after());

        // The closing delay is never shorter than 100 ms
        await advance(100);

        expect(inside()).toBeNull();
        expect(reported(onToggle)).toEqual([true, false]);
    });

    it("closes the panel when the cursor leaves the trigger for outside the React tree", async () => {
        const user = setupFakeTimers();
        const onToggle = vi.fn<(visible: boolean) => void>();

        render(<HoverPopover closeDelay={200} onToggle={onToggle} />);

        await user.hover(trigger());
        expect(inside()).not.toBeNull();

        // The cursor goes to the body of the page, which React does not manage
        await user.unhover(trigger());
        await advance(300);

        expect(inside()).toBeNull();
        expect(reported(onToggle)).toEqual([true, false]);
    });
});

describe("Popover, trigger: click (interaction)", () => {
    it("opens the panel on a click on the trigger and closes it on the next one", async () => {
        const user = userEvent.setup();
        const onToggle = vi.fn<(visible: boolean) => void>();

        render(<ClickPopover onToggle={onToggle} />);

        expect(isExpanded()).toBe("false");
        expect(trigger().getAttribute("aria-controls")).toBeNull();

        await user.click(trigger());

        expect(inside()).not.toBeNull();
        expect(isExpanded()).toBe("true");
        expect(document.getElementById(trigger().getAttribute("aria-controls") ?? "")).toBe(insideButton().closest(".bbr-popover__panel"));

        await user.click(trigger());

        expect(inside()).toBeNull();
        expect(isExpanded()).toBe("false");
        expect(onToggle.mock.calls).toEqual([[true], [false]]);
    });

    it("closes the panel on a click outside of it and tells the owner", async () => {
        const user = userEvent.setup();
        const onToggle = vi.fn<(visible: boolean) => void>();

        render(<ClickPopover onToggle={onToggle} />);

        await user.click(trigger());
        await user.click(after());

        expect(inside()).toBeNull();
        expect(isExpanded()).toBe("false");
        expect(onToggle.mock.calls).toEqual([[true], [false]]);
    });

    it("keeps the panel open on a click outside of it with hideOnOuterClick set to false: the trigger still closes it", async () => {
        const user = userEvent.setup();
        const onToggle = vi.fn<(visible: boolean) => void>();

        render(<ClickPopover hideOnOuterClick={false} onToggle={onToggle} />);

        await user.click(trigger());
        await user.click(after());

        expect(inside()).not.toBeNull();
        expect(onToggle.mock.calls).toEqual([[true]]);

        await user.click(trigger());

        expect(inside()).toBeNull();
        expect(onToggle.mock.calls).toEqual([[true], [false]]);
    });

    it("closes the panel on Escape and tells the owner", async () => {
        const user = userEvent.setup();
        const onToggle = vi.fn<(visible: boolean) => void>();

        render(<ClickPopover onToggle={onToggle} />);

        await user.click(trigger());
        await user.keyboard("{Escape}");

        expect(inside()).toBeNull();
        expect(isExpanded()).toBe("false");
        expect(onToggle.mock.calls).toEqual([[true], [false]]);
    });

    it("follows the visible prop: a click on the trigger reports the inverse value and opens nothing until the owner does", async () => {
        const user = userEvent.setup();
        const onToggle = vi.fn<(visible: boolean) => void>();

        const { rerender } = render(<ClickPopover visible={false} onToggle={onToggle} />);

        await user.click(trigger());

        expect(inside()).toBeNull();
        expect(isExpanded()).toBe("false");
        expect(onToggle).toHaveBeenCalledExactlyOnceWith(true);

        rerender(<ClickPopover visible onToggle={onToggle} />);

        expect(inside()).not.toBeNull();
        expect(isExpanded()).toBe("true");

        await user.click(trigger());

        expect(inside()).not.toBeNull();
        expect(onToggle.mock.calls).toEqual([[true], [false]]);
    });

    it("follows the visible prop: a click outside and Escape report the close and leave the panel to the owner", async () => {
        const user = userEvent.setup();
        const onToggle = vi.fn<(visible: boolean) => void>();

        const { rerender } = render(<ClickPopover visible onToggle={onToggle} />);

        await user.click(after());

        expect(inside()).not.toBeNull();

        await user.keyboard("{Escape}");

        expect(inside()).not.toBeNull();
        expect(onToggle.mock.calls).toEqual([[false], [false]]);

        rerender(<ClickPopover visible={false} onToggle={onToggle} />);

        expect(inside()).toBeNull();
    });

    it("opens the panel on Enter on the trigger and moves the focus into it", async () => {
        const user = userEvent.setup();
        const onToggle = vi.fn<(visible: boolean) => void>();

        render(<ClickPopover onToggle={onToggle} />);

        await user.tab();

        expect(document.activeElement).toBe(trigger());

        await user.keyboard("{Enter}");

        expect(inside()).not.toBeNull();
        expect(document.activeElement).toBe(insideButton());
        expect(onToggle).toHaveBeenCalledExactlyOnceWith(true);
    });

    it("opens the panel on Space on the trigger when nothing inside it takes the focus: the wrapper is the button, and the focus moves into the panel", async () => {
        const user = userEvent.setup();

        render(
            <>
                <Popover onToggle={vi.fn()}>
                    <Popover.Trigger>Open</Popover.Trigger>
                    <Popover.Content>
                        <button type="button">Inside</button>
                    </Popover.Content>
                </Popover>
                <input aria-label="After" />
            </>
        );

        const wrapper = screen.getByRole("button", { name: "Open" });

        expect(wrapper.tagName).toBe("DIV");
        expect(wrapper.getAttribute("aria-expanded")).toBe("false");

        await user.tab();

        expect(document.activeElement).toBe(wrapper);

        await user.keyboard(" ");

        expect(insideButton()).not.toBeNull();
        expect(wrapper.getAttribute("aria-expanded")).toBe("true");
        expect(document.activeElement).toBe(insideButton());
    });

    it("closes the panel on the Tab that leaves it and moves the focus on from the trigger", async () => {
        const user = userEvent.setup();
        const onToggle = vi.fn<(visible: boolean) => void>();

        render(<ClickPopover onToggle={onToggle} />);

        await user.tab();
        await user.keyboard("{Enter}");

        expect(document.activeElement).toBe(insideButton());

        // Tab goes on inside the panel while there is an element to move to
        await user.tab();

        expect(document.activeElement).toBe(note());
        expect(inside()).not.toBeNull();

        // The Tab from the last element closes the panel and goes on from the trigger, as if the panel took no place in the Tab order
        await user.tab();

        expect(inside()).toBeNull();
        expect(document.activeElement).toBe(after());
        expect(onToggle.mock.calls).toEqual([[true], [false]]);
    });

    it("returns the focus to the trigger when the panel closes while the focus is inside it", async () => {
        const user = userEvent.setup();

        render(<ClickPopover onToggle={vi.fn()} />);

        await user.tab();
        await user.keyboard("{Enter}");

        expect(document.activeElement).toBe(insideButton());

        await user.keyboard("{Escape}");

        expect(inside()).toBeNull();
        expect(document.activeElement).toBe(trigger());
    });
});
