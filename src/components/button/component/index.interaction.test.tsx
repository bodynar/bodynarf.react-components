// @vitest-environment jsdom
import { createRef } from "react";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import Button from "./index";

const saveButton = (): HTMLButtonElement => screen.getByRole("button", { name: "Save" }) as HTMLButtonElement;

const nextField = (): HTMLElement => screen.getByRole("textbox", { name: "Next" });

afterEach(cleanup);

describe("Button (interaction)", () => {
    it.each([false, true])("forwards the ref to the focusable button and clears it on unmount (icon: %s)", (withIcon) => {
        const ref = createRef<HTMLButtonElement>();
        const { unmount } = render(<Button ref={ref} caption="Save" icon={withIcon ? { name: "floppy" } : undefined} />);

        expect(ref.current).toBe(saveButton());
        ref.current?.focus();
        expect(document.activeElement).toBe(saveButton());

        unmount();
        expect(ref.current).toBeNull();
    });

    it("takes the click, Enter and Space while it is available", async () => {
        const user = userEvent.setup();
        const onClick = vi.fn();
        render(<Button caption="Save" onClick={onClick} />);

        await user.click(saveButton());
        expect(onClick).toHaveBeenCalledTimes(1);

        // The click leaves the focus on the button
        expect(document.activeElement).toBe(saveButton());

        await user.keyboard("{Enter}");
        expect(onClick).toHaveBeenCalledTimes(2);

        await user.keyboard(" ");
        expect(onClick).toHaveBeenCalledTimes(3);
    });

    it("with isLoading is locked: it takes no click and no keys, Tab goes past it, and it reports aria-busy", async () => {
        const user = userEvent.setup();
        const onClick = vi.fn();
        render(
            <>
                <Button caption="Save" isLoading onClick={onClick} />
                <input aria-label="Next" />
            </>
        );

        const button = saveButton();

        expect(button.getAttribute("aria-busy")).toBe("true");
        expect(button.disabled).toBe(true);

        await user.click(button);

        expect(onClick).not.toHaveBeenCalled();

        // A locked button is not a Tab stop
        await user.tab();
        expect(document.activeElement).toBe(nextField());

        await user.keyboard("{Shift>}{Tab}{/Shift}");
        expect(document.activeElement).not.toBe(button);
        expect(onClick).not.toHaveBeenCalled();
    });

    it("with static is locked the same way and reports no aria-busy", async () => {
        const user = userEvent.setup();
        const onClick = vi.fn();
        render(
            <>
                <Button caption="Save" static onClick={onClick} />
                <input aria-label="Next" />
            </>
        );

        const button = saveButton();

        expect(button.getAttribute("aria-busy")).toBeNull();
        expect(button.disabled).toBe(true);

        await user.click(button);

        expect(onClick).not.toHaveBeenCalled();

        await user.tab();
        expect(document.activeElement).toBe(nextField());
        expect(onClick).not.toHaveBeenCalled();
    });

    it("with disabled is locked and reports no aria-busy", async () => {
        const user = userEvent.setup();
        const onClick = vi.fn();
        render(<Button caption="Save" disabled onClick={onClick} />);

        const button = saveButton();

        expect(button.getAttribute("aria-busy")).toBeNull();
        expect(button.disabled).toBe(true);

        await user.click(button);

        expect(onClick).not.toHaveBeenCalled();
    });
});
