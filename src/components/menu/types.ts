import type { BaseElementProps, ClickableElement } from "@bbr/types";

/** A single navigation item within the menu */
export type MenuItemConfig = {
    /** Unique identifier for the item */
    id: string;

    /** Visible label text */
    label: string;

    /**
     * Navigation address of the item.
     * The item is always an `<a>`: with `href` the browser navigates to the address, without it the link points
     * to `#`, the click is prevented and only `onItemClick` is called
     */
    href?: string;

    /** Bootstrap icon name (without `bi-` prefix) */
    icon?: string;

    /**
     * Mark item as disabled — not clickable, visually dimmed.
     * @default false
     */
    disabled?: boolean;
};

/** A labelled group of menu items */
export type MenuSectionConfig = {
    /** Items in this section */
    items: MenuItemConfig[];

    /** Optional section label displayed above the items */
    label?: string;
};

/** Menu component props */
export type MenuProps = BaseElementProps &
    ClickableElement & {
        /** Sections (groups) of navigation items */
        sections: MenuSectionConfig[];

        /**
         * ID of the currently active item.
         * The matching item receives the `is-active` class and reports itself with `aria-current="page"`
         */
        activeItemId?: string;

        /**
         * Item click handler.
         * Receives the `id` of the activated item: by a click or by Enter on the focused link. Disabled items are skipped
         */
        onItemClick?: (id: string) => void;
    };
