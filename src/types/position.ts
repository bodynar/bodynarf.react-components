/** Side of the anchor where a floating element is placed */
export type SidePosition =
    | "top"
    | "bottom"
    | "left"
    | "right";

/** Distance in pixels from the edges of the window; an unset edge does not limit the position */
export type EdgeOffsets = {
    /** Distance from the top edge of the window, in pixels */
    top?: number;

    /** Distance from the left edge of the window, in pixels */
    left?: number;

    /** Distance from the bottom edge of the window, in pixels */
    bottom?: number;

    /** Distance from the right edge of the window, in pixels */
    right?: number;
};
