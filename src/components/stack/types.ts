import type { ReactNode } from "react";

import type { BaseElementProps, LayoutElement } from "@bbr/types";

/** Stack component props */
export type StackProps = BaseElementProps & {
    /**
     * Stack content.
     * The gap, the alignment and `justify` apply to the direct children only
     */
    children: ReactNode;

    /**
     * Items alignment on the cross axis (`align-items`).
     * Visible when the items are narrower than the stack: they are placed against its left edge,
     * center or right edge. The default `stretch` makes an item as wide as the stack, unless the
     * item has its own width
     * @default "stretch"
     */
    align?: LayoutElement["align"];

    /**
     * Gap between the items (`gap`).
     * A string is any CSS value used as is, a number is the gap in rem (`1` is `1rem`)
     * @default "1rem"
     */
    gap?: LayoutElement["gap"];

    /**
     * Items distribution on the main axis (`justify-content`).
     * Takes effect when the stack is taller than its items — the height comes from outside: a
     * `className` or a `style` with the height, a flex parent. A stack that sizes itself to its
     * content leaves no free space to distribute.
     * With `reverse` it counts from the bottom edge: `flex-start` puts the items at the bottom
     * @default "flex-start"
     */
    justify?: LayoutElement["justify"];

    /**
     * Lay the items out from the bottom of the stack (`flex-direction: column-reverse`): the first
     * child is the lowest one.
     * The order of the items for a screen reader does not change
     * @default false
     */
    reverse?: boolean;
};
