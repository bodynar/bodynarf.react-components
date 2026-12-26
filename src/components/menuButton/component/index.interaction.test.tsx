// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { type ReactElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import MenuButton from "../index";
import { type MenuButtonEntry } from "../types";

const noop = (): void => undefined;

const actions: [MenuButtonEntry, ...Array<MenuButtonEntry>] = [
    { id: "rename", caption: "Rename", onClick: noop },
    { id: "duplicate", caption: "Duplicate", onClick: noop }
];

type ButtonProps = {
    disabled?: boolean;
    actions?: [MenuButtonEntry, ...Array<MenuButtonEntry>];
};

/** The "More actions" toggle over the actions */
const button = ({ disabled = false, actions: entries = actions }: ButtonProps = {}): ReactElement => (
    <MenuButton toggleLabel="More actions" actions={entries} disabled={disabled} />
);

const toggle = (): HTMLButtonElement => screen.getByRole("button", { name: "More actions" }) as HTMLButtonElement;

const menu = (): HTMLElement | null => screen.queryByRole("menu");

afterEach(cleanup);

describe("MenuButton (interaction)", () => {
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

    it("runs the handler of a clicked action and closes the menu", async () => {
        const onRename = vi.fn();
        const user = userEvent.setup();

        render(button({ actions: [{ id: "rename", caption: "Rename", onClick: onRename }] }));

        await user.click(toggle());
        await user.click(screen.getByRole("menuitem", { name: "Rename" }));

        expect(onRename).toHaveBeenCalledTimes(1);
        expect(menu()).toBeNull();
    });

    it("opens the menu on Enter on the toggle and brings the focus to its first action", async () => {
        const user = userEvent.setup();

        render(button());

        await user.tab();
        await user.keyboard("{Enter}");

        expect(menu()).not.toBeNull();
        expect(toggle().getAttribute("aria-expanded")).toBe("true");
        expect(document.activeElement).toBe(screen.getByRole("menuitem", { name: "Rename" }));
    });

    it("opens the menu on ArrowDown on the toggle and brings the focus to its first action", async () => {
        const user = userEvent.setup();

        render(button());

        await user.tab();
        await user.keyboard("{ArrowDown}");

        expect(menu()).not.toBeNull();
        expect(toggle().getAttribute("aria-expanded")).toBe("true");
        expect(document.activeElement).toBe(screen.getByRole("menuitem", { name: "Rename" }));
    });
});
