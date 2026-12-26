import type { CSSProperties } from "react";

/** Props of the layout containers that place their children with a gap between them */
export type LayoutElement = {
    /**
     * Items alignment on the cross axis (`align-items`) — across the main axis of the container:
     * the width of the items in a column, their height in a row.
     * `stretch` makes an item as large as the container on that axis, unless the item has its own
     * size; the other values place a smaller item against the start edge, in the center or against
     * the end edge
     */
    align?: CSSProperties["alignItems"];

    /**
     * Gap between the items (`gap`).
     * A string is any CSS value used as is, a number is the gap in rem (`1` is `1rem`)
     */
    gap?: string | number;

    /**
     * Items distribution on the main axis (`justify-content`).
     * Takes effect when the container has free space on its main axis; a container that sizes
     * itself to its content leaves none to distribute.
     * In a reversed container it counts from the end edge
     */
    justify?: CSSProperties["justifyContent"];
};
