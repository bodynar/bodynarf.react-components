// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { type FC, type ReactElement, useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import DropdownMenu from "../index";
import { type DropdownMenuItem } from "../types";

const items: Array<DropdownMenuItem> = [
    { key: "rename", label: "Rename" },
    { key: "copy", label: "Copy" },
    { key: "delete", label: "Delete" }
];

/** The same menu with its first item disabled: the keyboard has to go past it */
const keyboardItems: Array<DropdownMenuItem> = [
    { key: "rename", label: "Rename", disabled: true },
    { key: "copy", label: "Copy" },
    { key: "delete", label: "Delete" }
];

type MenuProps = {
    disabled?: boolean;
    onToggle: (open: boolean) => void;
};

/** The menu over an "Actions" button */
const Menu = ({ disabled = false, onToggle }: MenuProps): ReactElement => (
    <DropdownMenu items={items} disabled={disabled} onToggle={onToggle} trigger={<button type="button">Actions</button>} />
);

const trigger = (): HTMLButtonElement => screen.getByRole<HTMLButtonElement>("button", { name: "Actions" });

const menu = (): HTMLElement | null => screen.queryByRole("menu");

const isExpanded = (): string | null => trigger().getAttribute("aria-expanded");

/** The menu over the "Actions" button with the disabled first item */
const KeyboardMenu = (): ReactElement => <DropdownMenu items={keyboardItems} trigger={<button type="button">Actions</button>} />;

const item = (name: string): HTMLElement => screen.getByRole("menuitem", { name });

const tabStops = (): number[] => screen.getAllByRole("menuitem").map((element) => element.tabIndex);

afterEach(cleanup);

describe("DropdownMenu (interaction)", () => {
    it("uses the supplied title for a custom menu trigger", async () => {
        const CustomTrigger = () => <button type="button">Actions</button>;
        render(<DropdownMenu title="File actions" items={items} trigger={<CustomTrigger />} />);
        await userEvent.setup().click(trigger());
        expect(screen.getByRole("menu", { name: "File actions" })).toBeTruthy();
    });

    it("names the menu from its trigger text", async () => {
        const user = userEvent.setup();
        render(<Menu onToggle={vi.fn()} />);
        await user.click(trigger());
        expect(screen.getByRole("menu", { name: "Actions" })).toBeTruthy();
    });

    it("uses the accessible name and existing id of an icon-only trigger", async () => {
        const user = userEvent.setup();
        render(<DropdownMenu items={items} trigger={<button id="edit-trigger" type="button" aria-label="Edit" />} />);
        await user.click(screen.getByRole("button", { name: "Edit" }));
        expect(screen.getByRole("menu", { name: "Edit" }).getAttribute("aria-labelledby")).toBe("edit-trigger");
    });

    it("moves focus off an item that becomes disabled", async () => {
        const user = userEvent.setup();
        const control = (options: DropdownMenuItem[]) => <DropdownMenu items={options} trigger={<button type="button">Actions</button>} />;
        const { rerender } = render(control(items));
        await user.click(trigger());
        await user.keyboard("{End}");
        expect(document.activeElement).toBe(item("Delete"));
        rerender(control(items.map((entry) => ({ ...entry, disabled: entry.key === "delete" }))));
        expect(document.activeElement).toBe(item("Rename"));
    });

    it("reports closure when the opening callback immediately disables the menu", async () => {
        const user = userEvent.setup();
        const onToggle = vi.fn();
        const Owner: FC = () => {
            const [disabled, setDisabled] = useState(false);
            return (
                <Menu
                    disabled={disabled}
                    onToggle={(open) => {
                        onToggle(open);
                        if (open) setDisabled(true);
                    }}
                />
            );
        };
        render(<Owner />);
        await user.click(trigger());
        expect(menu()).toBeNull();
        expect(onToggle.mock.calls).toEqual([[true], [false]]);
    });

    it("uses the last item only for the opening requested by ArrowUp", async () => {
        const user = userEvent.setup();
        render(<KeyboardMenu />);
        await user.tab();
        await user.keyboard("{ArrowUp}");
        expect(document.activeElement).toBe(item("Delete"));
        await user.keyboard("{Escape}");
        await user.click(trigger());
        expect(document.activeElement).toBe(item("Copy"));
    });

    it("keeps a tab stop when the focused item is removed", async () => {
        const user = userEvent.setup();
        const renderMenu = (entries: DropdownMenuItem[]) => (
            <DropdownMenu items={entries} trigger={<button type="button">Actions</button>} />
        );
        const { rerender } = render(renderMenu(items));
        await user.click(trigger());
        await user.keyboard("{End}");
        expect(document.activeElement).toBe(item("Delete"));
        rerender(renderMenu(items.slice(0, 2)));
        expect(tabStops()).toEqual([0, -1]);
        expect(document.activeElement).toBe(item("Rename"));
    });

    it("closes the open menu when disabled arrives, tells the owner and returns the focus to the trigger", async () => {
        const onToggle = vi.fn<(open: boolean) => void>();
        const user = userEvent.setup();

        const { rerender } = render(<Menu onToggle={onToggle} />);

        await user.click(trigger());

        expect(menu()).not.toBeNull();
        expect(isExpanded()).toBe("true");
        expect(document.activeElement).toBe(screen.getByRole("menuitem", { name: "Rename" }));

        rerender(<Menu onToggle={onToggle} disabled />);

        expect(menu()).toBeNull();
        expect(isExpanded()).toBe("false");
        expect(document.activeElement).toBe(trigger());
        expect(onToggle.mock.calls).toEqual([[true], [false]]);
    });

    it("keeps the menu closed after the lock is lifted until the trigger opens it again", async () => {
        const onToggle = vi.fn<(open: boolean) => void>();
        const user = userEvent.setup();

        const { rerender } = render(<Menu onToggle={onToggle} />);

        await user.click(trigger());

        rerender(<Menu onToggle={onToggle} disabled />);
        rerender(<Menu onToggle={onToggle} />);

        expect(menu()).toBeNull();
        expect(isExpanded()).toBe("false");
        expect(onToggle.mock.calls).toEqual([[true], [false]]);

        await user.click(trigger());

        expect(menu()).not.toBeNull();
        expect(onToggle.mock.calls).toEqual([[true], [false], [true]]);
    });

    it("does not open the menu from the trigger while it is disabled, and reports nothing", async () => {
        const onToggle = vi.fn<(open: boolean) => void>();
        const user = userEvent.setup();

        render(<Menu onToggle={onToggle} disabled />);

        await user.click(trigger());

        expect(menu()).toBeNull();
        expect(isExpanded()).toBe("false");
        expect(onToggle).not.toHaveBeenCalled();
    });

    it("runs the handler of a clicked item once and closes the menu", async () => {
        const onCopy = vi.fn();
        const onToggle = vi.fn();
        const user = userEvent.setup();

        render(
            <DropdownMenu
                onToggle={onToggle}
                trigger={<button type="button">Actions</button>}
                items={[{ key: "copy", label: "Copy", onClick: onCopy }]}
            />
        );

        await user.click(trigger());
        await user.click(screen.getByRole("menuitem", { name: "Copy" }));

        expect(onCopy).toHaveBeenCalledTimes(1);
        expect(onToggle.mock.calls).toEqual([[true]]);
        expect(menu()).toBeNull();
        expect(document.activeElement).toBe(trigger());
    });

    it("opens the menu on ArrowDown on the trigger and brings the focus to its first enabled item", async () => {
        const user = userEvent.setup();

        render(<KeyboardMenu />);

        await user.tab();

        expect(document.activeElement).toBe(trigger());

        await user.keyboard("{ArrowDown}");

        expect(menu()).not.toBeNull();
        expect(isExpanded()).toBe("true");
        expect(document.activeElement).toBe(item("Copy"));
    });

    it("opens the menu on ArrowUp on the trigger and brings the focus to its last item", async () => {
        const user = userEvent.setup();

        render(<KeyboardMenu />);

        await user.tab();
        await user.keyboard("{ArrowUp}");

        expect(menu()).not.toBeNull();
        expect(isExpanded()).toBe("true");
        expect(document.activeElement).toBe(item("Delete"));
    });

    it("opens the menu on Enter on the trigger and brings the focus into it", async () => {
        const user = userEvent.setup();

        render(<KeyboardMenu />);

        await user.tab();
        await user.keyboard("{Enter}");

        expect(menu()).not.toBeNull();
        expect(document.activeElement).toBe(item("Copy"));
    });

    it("opens the menu on Space on the trigger and brings the focus into it", async () => {
        const user = userEvent.setup();

        render(<KeyboardMenu />);

        await user.tab();
        await user.keyboard(" ");

        expect(menu()).not.toBeNull();
        expect(document.activeElement).toBe(item("Copy"));
    });

    it("moves the focus with the arrows past the disabled item and around the edges", async () => {
        const user = userEvent.setup();

        render(<KeyboardMenu />);

        await user.click(trigger());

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

        render(<KeyboardMenu />);

        await user.click(trigger());
        await user.keyboard("{ArrowDown}");
        await user.keyboard("{Home}");

        expect(document.activeElement).toBe(item("Copy"));

        await user.keyboard("{End}");

        expect(document.activeElement).toBe(item("Delete"));
    });

    it("runs the handler of the focused item on Enter and closes the menu", async () => {
        const onCopy = vi.fn();
        const user = userEvent.setup();

        render(<DropdownMenu items={[{ key: "copy", label: "Copy", onClick: onCopy }]} trigger={<button type="button">Actions</button>} />);

        await user.click(trigger());
        await user.keyboard("{Enter}");

        expect(onCopy).toHaveBeenCalledTimes(1);
        expect(menu()).toBeNull();
    });

    it("runs the handler of the focused item on Space and closes the menu", async () => {
        const onCopy = vi.fn();
        const user = userEvent.setup();

        render(<DropdownMenu items={[{ key: "copy", label: "Copy", onClick: onCopy }]} trigger={<button type="button">Actions</button>} />);

        await user.click(trigger());
        await user.keyboard(" ");

        expect(onCopy).toHaveBeenCalledTimes(1);
        expect(menu()).toBeNull();
    });

    it("keeps the menu open and runs nothing on a click on a disabled item", async () => {
        const onRename = vi.fn();
        const user = userEvent.setup();

        render(
            <DropdownMenu
                trigger={<button type="button">Actions</button>}
                items={[
                    { key: "rename", label: "Rename", disabled: true, onClick: onRename },
                    { key: "copy", label: "Copy" }
                ]}
            />
        );

        await user.click(trigger());
        await user.click(item("Rename"));

        expect(onRename).not.toHaveBeenCalled();
        expect(menu()).not.toBeNull();
    });

    it("closes the menu on Escape and returns the focus to the trigger", async () => {
        const user = userEvent.setup();

        const onToggle = vi.fn();
        render(<Menu onToggle={onToggle} />);

        await user.click(trigger());

        expect(document.activeElement).toBe(item("Rename"));

        await user.keyboard("{Escape}");
        expect(onToggle.mock.calls).toEqual([[true], [false]]);

        expect(menu()).toBeNull();
        expect(isExpanded()).toBe("false");
        expect(document.activeElement).toBe(trigger());
    });

    it("closes the menu on Tab and moves the focus on from the trigger", async () => {
        const user = userEvent.setup();

        const onToggle = vi.fn();
        render(
            <>
                <Menu onToggle={onToggle} />
                <input aria-label="After" />
            </>
        );

        await user.click(trigger());
        await user.tab();

        expect(onToggle.mock.calls).toEqual([[true], [false]]);
        expect(menu()).toBeNull();
        expect(document.activeElement).toBe(screen.getByRole("textbox", { name: "After" }));
    });

    it("keeps the roles of a menu, marks the disabled item and leaves a single tab stop among the items", async () => {
        const user = userEvent.setup();

        render(<KeyboardMenu />);

        await user.click(trigger());

        const rename = item("Rename");
        const copy = item("Copy");
        const del = item("Delete");

        expect(screen.getAllByRole("menuitem")).toEqual([rename, copy, del]);
        expect(trigger().getAttribute("aria-haspopup")).toBe("menu");
        expect(rename.getAttribute("aria-disabled")).toBe("true");
        expect(copy.getAttribute("aria-disabled")).toBeNull();
        expect(del.getAttribute("aria-disabled")).toBeNull();

        // The tab stop stands on the focused item alone
        expect(tabStops()).toEqual([-1, 0, -1]);

        await user.keyboard("{ArrowDown}");

        expect(tabStops()).toEqual([-1, -1, 0]);
    });
});
