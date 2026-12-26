import type { MouseEventHandler } from "react";

import type { BaseElementProps } from "@bbr/types";

/** A single navigation item within the menu */
export type MenuItemConfig = {
    /** Unique identifier for the item */
    id: string;

    /** Visible label text */
    label: string;

    /**
     * Navigation address of the item.
     * With `href` the item is an `<a>` and the browser navigates to the address; without it the item
     * is a `<button>`: the click calls only `onItemClick`
     */
    href?: string;

    /** Bootstrap icon name (without `bi-` prefix) */
    icon?: string;

    /**
     * Mark item as disabled — not clickable, visually dimmed. A disabled item with `href` stays a link
     * that reports `aria-disabled="true"`: its click is prevented, so the browser does not navigate
     * @default false
     */
    disabled?: boolean;
};

/** A labelled group of menu items */
export type MenuSectionConfig = {
    /** Items in this section */
    items: MenuItemConfig[];

    /**
     * Unique identifier of the section across all sections.
     * It is the key of the section: set it when the sections change and a section keeps its `label`
     */
    id?: string;

    /** Optional section label displayed above the items */
    label?: string;
};

/** Menu component props */
export type MenuProps = BaseElementProps & {
    /** Sections (groups) of navigation items */
    sections: MenuSectionConfig[];

    /**
     * ID of the currently active item.
     * The matching item receives the `is-active` class and reports itself with `aria-current="page"`
     */
    activeItemId?: string;

    /**
     * Item click handler.
     * Receives the `id` of the activated item: by a click or by Enter on the focused item. Disabled items are skipped
     */
    onItemClick?: (id: string) => void;

    /**
     * Click handler of the menu itself. It receives every click inside the menu, the items included:
     * their own handlers run first
     */
    onClick?: MouseEventHandler<HTMLElement>;
};
