// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { type FC, useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import Modal from "../index";

const dialog = (name: string): HTMLElement => screen.getByRole("dialog", { name });

const active = (): Element | null => document.activeElement;

/** A page with the button that opens the window and a field after it: without the window the Tab order goes on to the field */
const Page: FC = () => {
    const [open, setOpen] = useState(false);

    return (
        <>
            <button type="button" onClick={() => setOpen(true)}>
                Open
            </button>
            {open ? (
                <Modal title="Confirm" closeOnBackgroundClick={false} onCloseClick={() => setOpen(false)}>
                    <input aria-label="Name" />
                    <button type="button">OK</button>
                </Modal>
            ) : null}
            <input aria-label="After" />
        </>
    );
};

/** A window opened from another one: the second is the top layer while both are open */
const NestedWindows: FC = () => {
    const [first, setFirst] = useState(false);
    const [second, setSecond] = useState(false);

    return (
        <>
            <button type="button" onClick={() => setFirst(true)}>
                Open first
            </button>
            {first ? (
                <Modal title="First" closeOnBackgroundClick={false} onCloseClick={() => setFirst(false)}>
                    <button type="button" onClick={() => setSecond(true)}>
                        Open second
                    </button>
                </Modal>
            ) : null}
            {second ? (
                <Modal title="Second" closeOnBackgroundClick={false} onCloseClick={() => setSecond(false)}>
                    <input aria-label="Note" />
                </Modal>
            ) : null}
        </>
    );
};

afterEach(cleanup);

describe("Modal (interaction)", () => {
    it("calls onEnterPress for Enter pressed on the window itself", async () => {
        const user = userEvent.setup();
        const onEnterPress = vi.fn();
        // No content inside the window: it has the focus by itself
        render(
            <Modal title="Confirm" onCloseClick={vi.fn()} onEnterPress={onEnterPress}>
                {null}
            </Modal>
        );

        // The focus lands on the window when it opens
        expect(active()).toBe(dialog("Confirm"));

        await user.keyboard("{Enter}");

        expect(onEnterPress).toHaveBeenCalledTimes(1);
    });

    it("leaves Enter to a field and to a button inside the window: onEnterPress is not called for them", async () => {
        const user = userEvent.setup();
        const onEnterPress = vi.fn();
        const onOk = vi.fn();
        render(
            <Modal title="Confirm" onCloseClick={vi.fn()} onEnterPress={onEnterPress}>
                <input aria-label="Name" />
                <button type="button" onClick={onOk}>
                    OK
                </button>
            </Modal>
        );

        // The Tab order of the window: the close button of the header, then the content
        await user.tab();
        await user.tab();

        expect(active()).toBe(screen.getByRole("textbox", { name: "Name" }));

        await user.keyboard("{Enter}");
        expect(onEnterPress).not.toHaveBeenCalled();

        await user.tab();

        expect(active()).toBe(screen.getByRole("button", { name: "OK" }));

        await user.keyboard("{Enter}");

        expect(onOk).toHaveBeenCalledTimes(1);
        expect(onEnterPress).not.toHaveBeenCalled();
    });

    it("keeps Tab inside the open window, Escape closes it and the focus returns to the button that opened it", async () => {
        const user = userEvent.setup();
        render(<Page />);

        await user.tab();

        expect(active()).toBe(screen.getByRole("button", { name: "Open" }));

        await user.keyboard("{Enter}");

        expect(active()).toBe(dialog("Confirm"));

        await user.tab();
        expect(active()).toBe(screen.getByRole("button", { name: "Close" }));

        await user.tab();
        expect(active()).toBe(screen.getByRole("textbox", { name: "Name" }));

        await user.tab();
        expect(active()).toBe(screen.getByRole("button", { name: "OK" }));

        // The last element forwards to the first one: the field behind the window is never reached
        await user.tab();
        expect(active()).toBe(screen.getByRole("button", { name: "Close" }));

        await user.keyboard("{Shift>}{Tab}{/Shift}");
        expect(active()).toBe(screen.getByRole("button", { name: "OK" }));

        await user.keyboard("{Escape}");

        expect(screen.queryByRole("dialog")).toBeNull();
        expect(active()).toBe(screen.getByRole("button", { name: "Open" }));
    });

    it("gives the keys of two open windows to the top one alone, and each close returns the focus to its own opener", async () => {
        const user = userEvent.setup();
        render(<NestedWindows />);

        await user.tab();
        await user.keyboard("{Enter}");
        expect(active()).toBe(dialog("First"));

        // The close button of the header comes first, the content of the window after it
        await user.tab();
        await user.tab();
        expect(active()).toBe(screen.getByRole("button", { name: "Open second" }));

        await user.keyboard("{Enter}");
        expect(active()).toBe(dialog("Second"));

        // Tab stays in the second window: the controls of the first one are not reached
        await user.tab();
        expect(active()).toBe(within(dialog("Second")).getByRole("button", { name: "Close" }));

        await user.tab();
        expect(active()).toBe(screen.getByRole("textbox", { name: "Note" }));

        await user.tab();
        expect(active()).toBe(within(dialog("Second")).getByRole("button", { name: "Close" }));

        // Escape goes to the top window alone
        await user.keyboard("{Escape}");
        expect(screen.queryByRole("dialog", { name: "Second" })).toBeNull();
        expect(dialog("First")).toBeDefined();
        expect(active()).toBe(screen.getByRole("button", { name: "Open second" }));

        await user.keyboard("{Escape}");
        expect(screen.queryByRole("dialog")).toBeNull();
        expect(active()).toBe(screen.getByRole("button", { name: "Open first" }));
    });
});
