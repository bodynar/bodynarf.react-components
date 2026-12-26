import type { ReactNode } from "react";

import type { BaseElementProps, DisableableElement, ElementIcon, SidePosition } from "@bbr/types";
import type { PopoverPosition } from "@bbr/components/popover";

/** Type of a dropdown menu entry */
export type DropdownMenuItemType = "item" | "separator" | "header";

/** Single dropdown menu entry */
export type DropdownMenuItem = {
    /** Unique entry identifier */
    key: string;

    /** Displayed text. Used by `item` and `header` entries */
    label?: string;

    /** Configuration of the entry icon */
    icon?: ElementIcon;

    /** Tooltip text (entry `title` attribute) */
    title?: string;

    /** Is entry disabled and cannot be clicked */
    disabled?: boolean;

    /**
     * Entry type.
     * @default "item"
     */
    type?: DropdownMenuItemType;

    /** Called when the entry is clicked */
    onClick?: () => void;
};

/** DropdownMenu component props type */
export type DropdownMenuProps = BaseElementProps &
    DisableableElement & {
        /**
         * Element which toggles the menu.
         * When it is a focusable HTML element (a `button`, an `a` with `href` and so on),
         * it gets `aria-haspopup`, `aria-expanded` and `aria-controls` of the menu.
         * A native trigger labels the menu. For a custom component, set `title` on DropdownMenu
         * to override the default accessible name ("Actions").
         */
        trigger: ReactNode;

        /** Menu entries */
        items: DropdownMenuItem[];

        /**
         * Placement of the menu relative to its trigger: a `PopoverPosition` value or the same side as a string.
         * @default PopoverPosition.Bottom
         */
        position?: PopoverPosition | SidePosition;

        /** Hide the menu on a click outside of it. Default is true */
        hideOnOuterClick?: boolean;

        /**
         * Called when the menu is opened or closed, including when an open menu is closed by `disabled`.
         * Item clicks are reported via the item `onClick` handlers only
         */
        onToggle?: (visible: boolean) => void;
    };
