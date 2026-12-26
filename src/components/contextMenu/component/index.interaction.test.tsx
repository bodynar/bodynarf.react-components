// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { type ReactElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import ContextMenu from "../index";
import { type ContextMenuItem } from "../types";

/** The menu with its first item disabled: the keyboard has to go past it */
const items: Array<ContextMenuItem> = [
    { key: "rename", label: "Rename", disabled: true },
    { key: "copy", label: "Copy" },
    { key: "delete", label: "Delete" }
];

type MenuProps = {
    disabled?: boolean;
    items?: Array<ContextMenuItem>;
};

/** The menu over a "File" button; the field after it stands for the rest of the page */
const FileMenu = ({ disabled = false, items: entries = items }: MenuProps): ReactElement => (
    <>
        <ContextMenu items={entries} disabled={disabled} ariaLabel="File actions">
            <button type="button">File</button>
        </ContextMenu>
        <input aria-label="After" />
    </>
);

const trigger = (): HTMLButtonElement => screen.getByRole("button", { name: "File" }) as HTMLButtonElement;

const menu = (): HTMLElement | null => screen.queryByRole("menu", { name: "File actions" });

const item = (name: string): HTMLElement => screen.getByRole("menuitem", { name }) as HTMLElement;

const itemNames = (): Array<string | null> => screen.getAllByRole("menuitem").map((element) => element.textContent);

const tabStops = (): number[] => screen.getAllByRole("menuitem").map((element) => element.tabIndex);

const after = (): HTMLInputElement => screen.getByRole("textbox", { name: "After" }) as HTMLInputElement;

/** The right click of the mouse on the element */
const rightClick = (user: ReturnType<typeof userEvent.setup>, element: Element): Promise<void> =>
    user.pointer([{ target: element, keys: "[MouseRight]" }]);

/** Brings the focus to the trigger and opens the menu on it with the context menu key */
const openWithContextMenuKey = async (user: ReturnType<typeof userEvent.setup>): Promise<void> => {
    await user.tab();

    expect(document.activeElement).toBe(trigger());

    await user.keyboard("{ContextMenu}");
};

afterEach(cleanup);

describe("ContextMenu (interaction)", () => {
    it("opens the menu on a right click on the trigger, with the roles of a menu and of its items", async () => {
        const user = userEvent.setup();

        render(<FileMenu />);

        expect(menu()).toBeNull();

        await rightClick(user, trigger());

        expect(menu()).not.toBeNull();
        expect(itemNames()).toEqual(["Rename", "Copy", "Delete"]);
    });

    it("opens the menu on the context menu key and brings the focus to its first enabled item", async () => {
        const user = userEvent.setup();

        render(<FileMenu />);

        await openWithContextMenuKey(user);

        expect(menu()).not.toBeNull();
        expect(document.activeElement).toBe(item("Copy"));
    });

    it("opens the menu on Shift+F10 and brings the focus to its first enabled item", async () => {
        const user = userEvent.setup();

        render(<FileMenu />);

        await user.tab();
        await user.keyboard("{Shift>}{F10}{/Shift}");

        expect(menu()).not.toBeNull();
        expect(document.activeElement).toBe(item("Copy"));
    });

    it("gives a trigger that cannot take the focus a place in the Tab order and opens the menu on it from the keyboard", async () => {
        const user = userEvent.setup();

        render(
            <>
                <ContextMenu items={items} ariaLabel="File actions">
                    <div>File</div>
                </ContextMenu>
                <input aria-label="After" />
            </>
        );

        const triggerElement = screen.getByText("File");

        await user.tab();

        expect(document.activeElement).toBe(triggerElement);

        await user.keyboard("{ContextMenu}");

        expect(menu()).not.toBeNull();
        expect(document.activeElement).toBe(item("Copy"));
    });

    it("keeps the menu closed on a right click and on the context menu key while disabled", async () => {
        const user = userEvent.setup();

        render(<FileMenu disabled />);

        await rightClick(user, trigger());

        expect(menu()).toBeNull();

        await user.tab();
        await user.keyboard("{ContextMenu}");

        expect(menu()).toBeNull();
    });

    it("brings the focus to the tab stop of the open menu on ArrowDown and on ArrowUp pressed outside the menu", async () => {
        const user = userEvent.setup();

        render(<FileMenu />);

        await rightClick(user, trigger());

        expect(menu()).not.toBeNull();

        // Opening the menu takes the focus into it, and no action of the user brings it back to the trigger
        // while the menu stays open: the focus is put there directly, as a browser does when the user clicks away
        trigger().focus();

        await user.keyboard("{ArrowDown}");

        expect(document.activeElement).toBe(item("Copy"));

        trigger().focus();
        await user.keyboard("{ArrowUp}");

        expect(document.activeElement).toBe(item("Copy"));
        expect(menu()).not.toBeNull();
    });

    it("moves the focus with the arrows past the disabled item and around the edges of the menu", async () => {
        const user = userEvent.setup();

        render(<FileMenu />);

        await openWithContextMenuKey(user);

        expect(document.activeElement).toBe(item("Copy"));

        await user.keyboard("{ArrowDown}");

        expect(document.activeElement).toBe(item("Delete"));

        // The end of the menu leads back to its start, over the disabled item
        await user.keyboard("{ArrowDown}");

        expect(document.activeElement).toBe(item("Copy"));

        await user.keyboard("{ArrowUp}");

        expect(document.activeElement).toBe(item("Delete"));

        await user.keyboard("{ArrowUp}");

        expect(document.activeElement).toBe(item("Copy"));
    });

    it("brings the focus to the first enabled item on Home and to the last one on End", async () => {
        const user = userEvent.setup();

        render(<FileMenu />);

        await openWithContextMenuKey(user);
        await user.keyboard("{ArrowDown}");
        await user.keyboard("{Home}");

        expect(document.activeElement).toBe(item("Copy"));

        await user.keyboard("{End}");

        expect(document.activeElement).toBe(item("Delete"));
    });

    it("runs the handler of the focused item on Enter and closes the menu", async () => {
        const onCopy = vi.fn();
        const user = userEvent.setup();

        render(<FileMenu items={[{ key: "copy", label: "Copy", onClick: onCopy }]} />);

        await openWithContextMenuKey(user);
        await user.keyboard("{Enter}");

        expect(onCopy).toHaveBeenCalledTimes(1);
        expect(menu()).toBeNull();
    });

    it("runs the handler of the focused item on Space and closes the menu", async () => {
        const onCopy = vi.fn();
        const user = userEvent.setup();

        render(<FileMenu items={[{ key: "copy", label: "Copy", onClick: onCopy }]} />);

        await openWithContextMenuKey(user);
        await user.keyboard(" ");

        expect(onCopy).toHaveBeenCalledTimes(1);
        expect(menu()).toBeNull();
    });

    it("keeps the menu open and runs nothing on a click on a disabled item", async () => {
        const onRename = vi.fn();
        const user = userEvent.setup();

        render(
            <FileMenu
                items={[
                    { key: "rename", label: "Rename", disabled: true, onClick: onRename },
                    { key: "copy", label: "Copy" }
                ]}
            />
        );

        await rightClick(user, trigger());
        await user.click(item("Rename"));

        expect(onRename).not.toHaveBeenCalled();
        expect(menu()).not.toBeNull();
    });

    it("closes the menu on Escape and returns the focus to the trigger", async () => {
        const user = userEvent.setup();

        render(<FileMenu />);

        await openWithContextMenuKey(user);

        expect(document.activeElement).toBe(item("Copy"));

        await user.keyboard("{Escape}");

        expect(menu()).toBeNull();
        expect(document.activeElement).toBe(trigger());
    });

    it("closes the menu on Tab and moves the focus on from the trigger", async () => {
        const user = userEvent.setup();

        render(<FileMenu />);

        await openWithContextMenuKey(user);
        await user.tab();

        expect(menu()).toBeNull();
        expect(document.activeElement).toBe(after());
    });

    it("keeps the roles of the menu, marks the disabled item and leaves a single tab stop among the items", async () => {
        const user = userEvent.setup();

        render(<FileMenu />);

        await openWithContextMenuKey(user);

        const rename = item("Rename");
        const copy = item("Copy");
        const del = item("Delete");

        expect(screen.getAllByRole("menuitem")).toEqual([rename, copy, del]);
        expect(rename.getAttribute("aria-disabled")).toBe("true");
        expect(copy.getAttribute("aria-disabled")).toBeNull();
        expect(del.getAttribute("aria-disabled")).toBeNull();

        // The tab stop stands on the focused item alone
        expect(tabStops()).toEqual([-1, 0, -1]);

        await user.keyboard("{ArrowDown}");

        expect(tabStops()).toEqual([-1, -1, 0]);
    });

    it("separates the items with a divider that is no menu item and takes no place in the tab order", async () => {
        const user = userEvent.setup();

        render(<FileMenu items={[{ key: "rename", label: "Rename" }, { key: "separator" }, { key: "copy", label: "Copy" }]} />);

        await openWithContextMenuKey(user);

        const rename = item("Rename");
        const copy = item("Copy");

        expect(screen.getAllByRole("menuitem")).toEqual([rename, copy]);
        expect(screen.getByRole("separator")).not.toBeNull();
        expect(tabStops()).toEqual([0, -1]);

        await user.keyboard("{ArrowDown}");

        expect(document.activeElement).toBe(copy);
    });
});

it("does not replace the original trigger when a menu item gets a context menu event", async () => {
    const user = userEvent.setup();
    render(<FileMenu />);
    await openWithContextMenuKey(user);
    await user.keyboard("{ArrowDown}");
    expect(tabStops()).toEqual([-1, -1, 0]);
    await rightClick(user, item("Delete"));
    await user.keyboard("{Shift>}{F10}{/Shift}");
    expect(tabStops()).toEqual([-1, -1, 0]);
    await user.keyboard("{Escape}");
    expect(menu()).toBeNull();
    expect(document.activeElement).toBe(trigger());
});
