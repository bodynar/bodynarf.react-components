import type { CSSProperties, ReactNode } from "react";

import type { BaseElementProps, LayoutElement } from "@bbr/types";

/** Flexbox component props */
export type FlexboxProps = BaseElementProps & {
    /**
     * Flexbox content.
     * The gap, the alignment and `justify` apply to the direct children only
     */
    children: ReactNode;

    /**
     * Items alignment on the cross axis (`align-items`).
     * The cross axis depends on `direction`: the height of the items in a row, their width in a
     * column. Visible when the items differ in size on that axis. The default `stretch` makes an
     * item as tall as the tallest item of the row (as wide as the flexbox in a column), unless
     * the item has its own size
     * @default "stretch"
     */
    align?: LayoutElement["align"];

    /**
     * Distance between the columns of the items (`column-gap`).
     * In a row it is the distance between the items. In a column the items stand in one column,
     * so it is visible only when they wrap into several columns: `wrap` with items that are
     * taller than the flexbox.
     * Overrides the column part of `gap`
     * @default "0"
     */
    columnGap?: LayoutElement["gap"];

    /**
     * Direction of the main axis (`flex-direction`).
     * `row` and `row-reverse` lay the items out in a row, `column` and `column-reverse` in a
     * column. The `*-reverse` values start from the end of the axis: the first child is the
     * rightmost or the lowest one, and `justify` counts from that edge too. The order of the
     * items for a screen reader does not change.
     * In a column the items are as wide as the flexbox and `justify` works only when the flexbox
     * is taller than its items — the height comes from outside
     * @default "row"
     */
    direction?: CSSProperties["flexDirection"];

    /**
     * Gap between the items (`gap`): sets both the distance between the rows of the items and
     * between their columns. `rowGap` and `columnGap` override each their own part.
     * A string is any CSS value used as is, a number is the gap in rem (`1` is `1rem`)
     * @default "0"
     */
    gap?: LayoutElement["gap"];

    /**
     * Items distribution on the main axis (`justify-content`).
     * Takes effect when the flexbox has free space on its main axis. In a row that is its width,
     * in a column — the height, which comes from outside: a `className` or a `style` with the
     * height, a flex parent. A flexbox that sizes itself to its content leaves no free height to
     * distribute.
     * With `row-reverse` / `column-reverse` it counts from the end edge
     * @default "flex-start"
     */
    justify?: LayoutElement["justify"];

    /**
     * Distance between the rows of the items (`row-gap`).
     * Visible when the items are in more than one row: in a column it is the distance between
     * the items, in a row it shows with `wrap`, when the items did not fit and moved to a new
     * line.
     * Overrides the row part of `gap`
     * @default "0"
     */
    rowGap?: LayoutElement["gap"];

    /**
     * Items wrapping behavior (`flex-wrap`): the items that do not fit move to a new line —
     * below the row in a row, to the right of the column in a column.
     * The default `nowrap` keeps the items on one line: they shrink when they can
     * @default "nowrap"
     */
    wrap?: CSSProperties["flexWrap"];
};
