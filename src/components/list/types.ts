import { CSSProperties, ReactNode } from "react";

import { BaseElementProps, ElementIcon, SizableElement } from "@bbr/types";

/** Kind of the list: the items are marked with bullets or with numbers */
export type ListType =
    | "ordered"
    | "unordered";

/** Ordered or unordered list */
export type ListProps =
    & BaseElementProps
    & SizableElement
    & {
        /** Items — `List.Item` elements */
        children: ReactNode;

        /**
         * Kind of the list.
         * @default "unordered"
         */
        type?: ListType;

        /**
         * Icon that replaces the marker of every item.
         * An `icon` of a `List.Item` overrides it; its `size` is the `size` of the list unless `icon.size` is set
         */
        icon?: ElementIcon;

        /**
         * Gap between the items.
         * Numeric values are treated as pixels, string values are used as is
         * @default "0.25em"
         */
        spacing?: string | number;

        /**
         * Center the icon against the whole item; by default it stays on the first line.
         * Works only for the items with an icon, the `icon` of the list or of the `List.Item`.
         * Visible when an item takes several lines or the icon is taller than the line
         * @default false
         */
        center?: boolean;

        /**
         * Extra indent of the items, useful for nested lists.
         * @default false
         */
        withPadding?: boolean;

        /**
         * Type of the markers: a CSS `list-style-type` value.
         * Works only without an `icon`: an icon replaces the markers
         */
        listStyleType?: CSSProperties["listStyleType"];

        /**
         * Number the ordered list starts from.
         * Works only with `type: "ordered"`
         * @default 1
         */
        start?: number;

        /**
         * Number the ordered list backwards.
         * Works only with `type: "ordered"`
         * @default false
         */
        reversed?: boolean;
    };

/** List.Item sub-component props */
export type ListItemProps = BaseElementProps & {
    /** Item content */
    children: ReactNode;

    /**
     * Icon that replaces the marker of the item; overrides the `icon` of the `List`.
     * In an ordered list the item shows the icon instead of its number
     */
    icon?: ElementIcon;

    /**
     * Number of the item; the next items continue from it.
     * Works only in an ordered list (`type: "ordered"`); an item with an `icon` shows the icon instead of the number
     */
    value?: number;
};
