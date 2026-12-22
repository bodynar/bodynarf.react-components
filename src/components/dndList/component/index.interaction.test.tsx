// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { type FC, useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import type { DndListItem } from "../types";
import DndList from "./index";

type Item = DndListItem & { name: string };

const items: Array<Item> = [
    { id: 1, name: "One" },
    { id: 2, name: "Two" },
    { id: 3, name: "Three" }
];

/** The list on the owner's state: the reported order is applied to `items`, as an application does it */
const List: FC<{ onReorder: (next: Array<Item>) => void }> = ({ onReorder }) => {
    const [list, setList] = useState<Array<Item>>(items);

    return (
        <DndList
            items={list}
            onReorder={(next) => {
                setList(next);
                onReorder(next);
            }}
        >
            {(item) => item.name}
        </DndList>
    );
};

/** The items are focusable boxes without a role: they are told apart by their text */
const focusableItems = (container: HTMLElement): Array<HTMLElement> =>
    Array.from(container.querySelectorAll<HTMLElement>('[tabindex="0"]'));

const itemNames = (container: HTMLElement): Array<string | null> => focusableItems(container).map((item) => item.textContent);

const item = (container: HTMLElement, name: string): HTMLElement =>
    focusableItems(container).find((element) => element.textContent === name)!;

const LIFTED = "Item lifted. Use the up and down arrow keys to move it, Space to drop it, Escape to cancel.";

afterEach(cleanup);

describe("DndList (interaction)", () => {
    it("lifts the focused item with Space and moves it with the arrows while it keeps the focus", async () => {
        const user = userEvent.setup();
        const { container } = render(
            <DndList items={items} onReorder={vi.fn()}>
                {(item) => item.name}
            </DndList>
        );

        expect(itemNames(container)).toEqual(["One", "Two", "Three"]);

        await user.tab();

        expect(document.activeElement).toBe(item(container, "One"));

        await user.keyboard(" ");

        expect(screen.getByText(LIFTED)).toBeDefined();

        // The list is shown in the order that is applied on the drop
        await user.keyboard("{ArrowDown}");

        expect(itemNames(container)).toEqual(["Two", "One", "Three"]);
        expect(document.activeElement).toBe(item(container, "One"));
        expect(screen.getByText("Item at position 2 of 3.")).toBeDefined();

        await user.keyboard("{ArrowDown}{ArrowDown}");

        // The last position: the item stays on it
        expect(itemNames(container)).toEqual(["Two", "Three", "One"]);
        expect(document.activeElement).toBe(item(container, "One"));

        await user.keyboard("{ArrowUp}");

        expect(itemNames(container)).toEqual(["Two", "One", "Three"]);
        expect(screen.getByText("Item at position 2 of 3.")).toBeDefined();
    });

    it("cancels the move with Escape: the list returns to its order and nothing is reported", async () => {
        const user = userEvent.setup();
        const onReorder = vi.fn();
        const { container } = render(
            <DndList items={items} onReorder={onReorder}>
                {(item) => item.name}
            </DndList>
        );

        await user.tab();
        await user.keyboard(" {ArrowDown}");

        expect(itemNames(container)).toEqual(["Two", "One", "Three"]);

        await user.keyboard("{Escape}");

        expect(itemNames(container)).toEqual(["One", "Two", "Three"]);
        expect(document.activeElement).toBe(item(container, "One"));
        expect(onReorder).not.toHaveBeenCalled();
        expect(screen.getByText("Move cancelled.")).toBeDefined();
    });

    it("drops the moved item with Space and reports the new order once", async () => {
        const user = userEvent.setup();
        const onReorder = vi.fn();
        const { container } = render(<List onReorder={onReorder} />);

        await user.tab();
        await user.keyboard(" {ArrowDown}{ArrowDown} ");

        expect(onReorder).toHaveBeenCalledExactlyOnceWith([items[1], items[2], items[0]]);
        expect(itemNames(container)).toEqual(["Two", "Three", "One"]);
        expect(screen.getByText("Item dropped.")).toBeDefined();
    });

    it("keeps the order when the lifted item is dropped at its own place", async () => {
        const user = userEvent.setup();
        const onReorder = vi.fn();
        const { container } = render(
            <DndList items={items} onReorder={onReorder}>
                {(item) => item.name}
            </DndList>
        );

        await user.tab();
        await user.keyboard("  ");

        expect(onReorder).not.toHaveBeenCalled();
        expect(itemNames(container)).toEqual(["One", "Two", "Three"]);
        expect(screen.getByText("Item is back at its place.")).toBeDefined();
    });
});
