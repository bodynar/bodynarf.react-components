// @vitest-environment jsdom
import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it, vi } from "vitest";

import SidePanel from "../index";

afterEach(cleanup);

it("keeps a close control with a long title and restores focus on close", async () => {
    const user = userEvent.setup();
    const close = vi.fn();
    const panel = (open: boolean) => (
        <>
            <button type="button">Open</button>
            <SidePanel isOpen={open} onClose={close}>
                <SidePanel.Title>{"Long title ".repeat(20)}</SidePanel.Title>
                <SidePanel.Body>Content</SidePanel.Body>
            </SidePanel>
        </>
    );
    const { rerender } = render(panel(false));
    const trigger = screen.getByRole("button", { name: "Open" });
    trigger.focus();
    rerender(panel(true));
    const button = within(await screen.findByRole("dialog")).getByRole("button", { name: "Close panel" });
    await user.click(button);
    expect(close).toHaveBeenCalledOnce();
    rerender(panel(false));
    await waitFor(() => expect(document.activeElement).toBe(trigger));
});
