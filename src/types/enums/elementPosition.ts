/** Position of element */
export enum ElementPosition {
    /** Left aligned */
    Left = "left",

    /** Center aligned */
    Center = "center",

    /** Right aligned */
    Right = "right"
}

/** Element position on the horizontal axis: left or right, without the center placement */
export type HorizontalPosition = ElementPosition.Left | ElementPosition.Right;

/**
 * Element position on the horizontal axis.
 * @deprecated [Will be removed in v1.18] Since v1.17 — use `HorizontalPosition` instead.
 */
export type ElementFloatPosition = HorizontalPosition;
