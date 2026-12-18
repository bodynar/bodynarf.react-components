import type { CSSProperties, ReactNode } from "react";

import type { BaseElementProps, LayoutElement } from "@bbr/types";

/** Group component props */
export type GroupProps = BaseElementProps & {
    /**
     * Group content.
     * Each direct child is an item of the row: the gap, the alignment and `grow` apply to the
     * direct children only
     */
    children: ReactNode;

    /**
     * Items alignment on the cross axis (`align-items`).
     * Visible when the items differ in height: they are placed against each other by their top
     * edge, center or bottom edge
     * @default "center"
     */
    align?: LayoutElement["align"];

    /**
     * Gap between the items (`gap`).
     * A string is any CSS value used as is, a number is the gap in rem (`1` is `1rem`)
     * @default "1rem"
     */
    gap?: LayoutElement["gap"];

    /**
     * The items share the free space of the row: each direct child gets `flex-grow: 1`.
     * Takes effect when the row has free space — items that fill it do not change.
     * Children that render nothing (`null`, `undefined`, `true`, `false`) are not items; a child
     * component that renders an empty or hidden element stays an item and keeps its share
     * @default false
     */
    grow?: boolean;

    /**
     * An item takes no more than one share of the row: its `max-width` is the width of the row
     * divided by the number of items, so a wider item shrinks to its share.
     * Works only with `grow`
     * @default true
     */
    preventGrowOverflow?: boolean;

    /**
     * Items distribution on the main axis (`justify-content`).
     * Has no visible effect with `grow` — the items take all the free space of the row — and when
     * the items fill the whole row.
     * With `reverse` it counts from the right edge: `flex-start` puts the items on the right
     * @default "flex-start"
     */
    justify?: LayoutElement["justify"];

    /**
     * Lay the items out from the end of the row (`flex-direction: row-reverse`): the first child
     * is the rightmost one.
     * The order of the items for a screen reader does not change
     * @default false
     */
    reverse?: boolean;

    /**
     * Items wrapping behavior (`flex-wrap`): the items that do not fit in the row move to a new line
     * @default "wrap"
     */
    wrap?: CSSProperties["flexWrap"];
};
