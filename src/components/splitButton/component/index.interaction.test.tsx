// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { type ReactElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import SplitButton from "../index";
import { type SplitButtonAction } from "../types";

const noop = (): void => undefined;

const actions: [SplitButtonAction, ...Array<SplitButtonAction>] = [
    { id: "save-draft", caption: "Save draft", onClick: noop },
    { id: "archive", caption: "Archive", onClick: noop }
];

type ButtonProps = {
    disabled?: boolean;
    isLoading?: boolean;
};

/** The "Save" button with its "More actions" toggle over two actions */
const button = ({ disabled = false, isLoading = false }: ButtonProps = {}): ReactElement => (
    <SplitButton caption="Save" toggleLabel="More actions" actions={actions} onClick={noop} disabled={disabled} isLoading={isLoading} />
);

const toggle = (): HTMLButtonElement => screen.getByRole("button", { name: "More actions" }) as HTMLButtonElement;

const menu = (): HTMLElement | null => screen.queryByRole("menu");

afterEach(cleanup);

describe("SplitButton (interaction)", () => {
    it("closes the open menu when disabled arrives and locks the toggle; the menu stays closed after the unlock until the toggle opens it again", async () => {
        const user = userEvent.setup();

        const { rerender } = render(button());

        await user.click(toggle());

        expect(menu()).not.toBeNull();

        rerender(button({ disabled: true }));

        expect(menu()).toBeNull();
        expect(toggle().disabled).toBe(true);

        rerender(button());

        expect(menu()).toBeNull();
        expect(toggle().disabled).toBe(false);

        await user.click(toggle());

        expect(menu()).not.toBeNull();
    });

    it("closes the open menu when isLoading arrives: the toggle opens nothing while the loading lasts, and the menu stays closed after it", async () => {
        const user = userEvent.setup();

        const { rerender } = render(button());

        await user.click(toggle());

        rerender(button({ isLoading: true }));

        expect(menu()).toBeNull();

        await user.click(toggle());

        expect(menu()).toBeNull();

        rerender(button());

        expect(menu()).toBeNull();
    });

    it("opens the menu on Enter on the toggle and brings the focus to its first action", async () => {
        const user = userEvent.setup();

        render(button());

        await user.tab();
        await user.tab();

        expect(document.activeElement).toBe(toggle());
        await user.keyboard("{Enter}");

        expect(menu()).not.toBeNull();
        expect(toggle().getAttribute("aria-expanded")).toBe("true");
        expect(document.activeElement).toBe(screen.getByRole("menuitem", { name: "Save draft" }));
    });

    it("opens the menu on ArrowDown on the toggle and brings the focus to its first action", async () => {
        const user = userEvent.setup();

        render(button());

        await user.tab();
        await user.tab();

        expect(document.activeElement).toBe(toggle());
        await user.keyboard("{ArrowDown}");

        expect(menu()).not.toBeNull();
        expect(toggle().getAttribute("aria-expanded")).toBe("true");
        expect(document.activeElement).toBe(screen.getByRole("menuitem", { name: "Save draft" }));
    });

    it("keeps the menu closed from the primary button: Enter runs its handler and the arrows do nothing", async () => {
        const onPrimary = vi.fn();
        const user = userEvent.setup();

        render(<SplitButton caption="Save" toggleLabel="More actions" actions={actions} onClick={onPrimary} />);

        await user.tab();

        expect(document.activeElement).toBe(screen.getByRole("button", { name: "Save" }));

        await user.keyboard("{Enter}");

        expect(onPrimary).toHaveBeenCalledTimes(1);
        expect(menu()).toBeNull();

        await user.keyboard("{ArrowDown}");

        expect(menu()).toBeNull();
        expect(toggle().getAttribute("aria-expanded")).toBe("false");
    });
});
