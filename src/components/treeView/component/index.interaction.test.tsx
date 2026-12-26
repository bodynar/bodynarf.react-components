// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import type { TreeNode } from "../types";
import TreeView from "./index";

const nodes: TreeNode[] = [
    {
        id: "src",
        label: "src",
        children: [
            { id: "components", label: "components", children: [{ id: "button", label: "button.tsx" }] },
            { id: "hooks", label: "hooks.ts" }
        ]
    },
    { id: "readme", label: "readme.md" }
];

/** The labels of every row in the order the rows stand in the DOM */
const labels = ["src", "components", "button.tsx", "hooks.ts", "readme.md"];

/**
 * The accessible name of an expanded row includes the names of the rows nested in it,
 * so a row is found by the start of its name
 */
const row = (name: string): HTMLElement => screen.getByRole("treeitem", { name: (accessibleName) => accessibleName.startsWith(name) });

/** Labels of the rows that are in the DOM: the children of a collapsed node are not rendered */
const visibleRows = (): Array<string> =>
    labels.filter((label) => screen.queryByRole("treeitem", { name: (name) => name.startsWith(label) }) !== null);

const checkbox = (name: string): HTMLInputElement => screen.getByRole("checkbox", { name }) as HTMLInputElement;

afterEach(cleanup);

describe("TreeView (interaction)", () => {
    it("takes the focus on the first row at the first Tab and moves it with the arrows, the Tab stop follows the focus", async () => {
        const user = userEvent.setup();
        render(<TreeView nodes={nodes} />);

        expect(row("src").tabIndex).toBe(0);
        expect(row("readme.md").tabIndex).toBe(-1);

        await user.tab();

        expect(document.activeElement).toBe(row("src"));

        await user.keyboard("{ArrowDown}");

        expect(document.activeElement).toBe(row("readme.md"));
        expect(row("readme.md").tabIndex).toBe(0);
        expect(row("src").tabIndex).toBe(-1);

        // The last row: the focus stays on it
        await user.keyboard("{ArrowDown}");
        expect(document.activeElement).toBe(row("readme.md"));

        await user.keyboard("{ArrowUp}");

        expect(document.activeElement).toBe(row("src"));
        expect(row("src").tabIndex).toBe(0);
        expect(row("readme.md").tabIndex).toBe(-1);
    });

    it("expands the focused node with ArrowRight and collapses it with ArrowLeft", async () => {
        const user = userEvent.setup();
        render(<TreeView nodes={nodes} />);

        await user.tab();
        expect(visibleRows()).toEqual(["src", "readme.md"]);

        await user.keyboard("{ArrowRight}");

        expect(visibleRows()).toEqual(["src", "components", "hooks.ts", "readme.md"]);
        expect(row("src").getAttribute("aria-expanded")).toBe("true");
        expect(document.activeElement).toBe(row("src"));

        await user.keyboard("{ArrowLeft}");

        expect(visibleRows()).toEqual(["src", "readme.md"]);
        expect(row("src").getAttribute("aria-expanded")).toBe("false");
    });

    it("moves the focus to the first child with ArrowRight on an expanded node", async () => {
        const user = userEvent.setup();
        render(<TreeView nodes={nodes} expandedIds={new Set(["src"])} />);

        await user.tab();
        await user.keyboard("{ArrowRight}");

        expect(document.activeElement).toBe(row("components"));
    });

    it("moves the focus through the nested rows with ArrowDown and ArrowUp", async () => {
        const user = userEvent.setup();
        render(<TreeView nodes={nodes} expandedIds={new Set(["src", "components"])} />);

        await user.tab();

        for (const label of ["components", "button.tsx", "hooks.ts", "readme.md"]) {
            await user.keyboard("{ArrowDown}");
            expect(document.activeElement, label).toBe(row(label));
        }

        // The last row: the focus stays on it
        await user.keyboard("{ArrowDown}");
        expect(document.activeElement).toBe(row("readme.md"));

        for (const label of ["hooks.ts", "button.tsx", "components", "src"]) {
            await user.keyboard("{ArrowUp}");
            expect(document.activeElement, label).toBe(row(label));
        }
    });

    it("moves the focus to the first row with Home and to the last row with End", async () => {
        const user = userEvent.setup();
        render(<TreeView nodes={nodes} expandedIds={new Set(["src"])} />);

        await user.tab();
        await user.keyboard("{ArrowDown}{ArrowDown}");

        expect(document.activeElement).toBe(row("hooks.ts"));

        await user.keyboard("{End}");
        expect(document.activeElement).toBe(row("readme.md"));

        await user.keyboard("{Home}");
        expect(document.activeElement).toBe(row("src"));
    });

    it("moves the Tab stop onto a nested row that takes the focus", async () => {
        const user = userEvent.setup();
        render(<TreeView nodes={nodes} expandedIds={new Set(["src"])} />);

        await user.tab();
        await user.keyboard("{ArrowRight}");

        expect(document.activeElement).toBe(row("components"));
        expect(row("components").tabIndex).toBe(0);
        expect(row("src").tabIndex).toBe(-1);
    });

    it("goes to the parent with ArrowLeft on a collapsed nested row: the parent stays expanded", async () => {
        const user = userEvent.setup();
        render(<TreeView nodes={nodes} />);

        // The first ArrowRight expands `src`, the second one moves the focus to its first child
        await user.tab();
        await user.keyboard("{ArrowRight}{ArrowRight}");

        expect(document.activeElement).toBe(row("components"));

        await user.keyboard("{ArrowLeft}");

        expect(document.activeElement).toBe(row("src"));
        expect(visibleRows()).toEqual(["src", "components", "hooks.ts", "readme.md"]);
    });

    it("toggles the selection of a nested row with Enter", async () => {
        const user = userEvent.setup();
        const onSelectionChange = vi.fn();
        render(<TreeView nodes={nodes} expandedIds={new Set(["src"])} onSelectionChange={onSelectionChange} />);

        await user.tab();
        await user.keyboard("{ArrowRight}{Enter}");

        expect(document.activeElement).toBe(row("components"));
        expect(row("components").getAttribute("aria-selected")).toBe("true");
        expect(row("src").getAttribute("aria-selected")).toBe("false");
        expect(onSelectionChange).toHaveBeenLastCalledWith(new Set(["components"]));
    });

    it("with checkboxes moves the Tab stop onto the row whose checkbox takes the focus", async () => {
        const user = userEvent.setup();
        render(<TreeView nodes={nodes} showCheckboxes expandedIds={new Set(["src", "components"])} />);

        await user.tab();
        await user.tab();
        await user.tab();

        expect(document.activeElement).toBe(checkbox("components"));
        expect(row("components").tabIndex).toBe(0);
        expect(row("src").tabIndex).toBe(-1);
    });

    it("toggles the selection of the focused row with Enter and reports the whole selection", async () => {
        const user = userEvent.setup();
        const onSelectionChange = vi.fn();
        render(<TreeView nodes={nodes} onSelectionChange={onSelectionChange} />);

        await user.tab();
        expect(row("src").getAttribute("aria-selected")).toBe("false");

        await user.keyboard("{Enter}");

        expect(row("src").getAttribute("aria-selected")).toBe("true");
        expect(onSelectionChange).toHaveBeenLastCalledWith(new Set(["src"]));

        await user.keyboard("{Enter}");

        expect(row("src").getAttribute("aria-selected")).toBe("false");
        expect(onSelectionChange).toHaveBeenLastCalledWith(new Set());
    });

    it("counts a parent as selected when all its descendants are: the next click on it clears the subtree", async () => {
        const user = userEvent.setup();
        const onSelectionChange = vi.fn();
        render(
            <TreeView
                multiSelect
                nodes={nodes}
                showCheckboxes
                onSelectionChange={onSelectionChange}
                expandedIds={new Set(["src", "components"])}
            />
        );

        await user.click(checkbox("button.tsx"));

        expect(checkbox("components").checked).toBe(true);
        expect(checkbox("src").indeterminate).toBe(true);
        expect(onSelectionChange).toHaveBeenLastCalledWith(new Set(["button"]));

        // Every descendant of `components` is selected: the node counts as selected, so the click clears them all
        await user.click(checkbox("components"));

        expect(checkbox("components").checked).toBe(false);
        expect(checkbox("button.tsx").checked).toBe(false);
        expect(onSelectionChange).toHaveBeenLastCalledWith(new Set());
    });
});

it("toggles the parent itself in single selection mode and isolates the reported set", async () => {
    const user = userEvent.setup();
    const onSelectionChange = vi.fn((ids: Set<string>) => ids.clear());
    render(<TreeView nodes={nodes} showCheckboxes onSelectionChange={onSelectionChange} />);
    await user.click(checkbox("src"));
    expect(checkbox("src").checked).toBe(true);
    expect(row("src").getAttribute("aria-selected")).toBe("true");
    await user.click(checkbox("src"));
    expect(checkbox("src").checked).toBe(false);
    expect(row("src").getAttribute("aria-selected")).toBe("false");
});
