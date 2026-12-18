import type { ReactNode } from "react";

import type { BaseElementProps, DisableableElement } from "@bbr/types";

/** A single context menu item */
export type ContextMenuItem = {
    /** Unique key */
    key: string;

    /** Display label. When omitted the item is treated as a divider */
    label?: string;

    /** Bootstrap icon name (without `bi-` prefix) */
    icon?: string;

    /** Whether this item is disabled */
    disabled?: boolean;

    /** Called when the item is clicked */
    onClick?: () => void;
};

/** ContextMenu component props */
export type ContextMenuProps = BaseElementProps &
    DisableableElement & {
        /** Items to show in the menu */
        items: ContextMenuItem[];

        /**
         * The element that opens the menu by the right click.
         * From the keyboard the menu is opened on it by Shift+F10 or the context menu key: an element
         * that cannot take the focus by itself (a `div`, a `table`) gets a place in the Tab order —
         * or the button role when it has `onClick`. A custom component has to make its root element focusable itself
         */
        children: ReactNode;

        /** Accessible name of the menu */
        ariaLabel?: string;
    };
