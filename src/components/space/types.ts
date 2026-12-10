import { BaseElementProps, ElementSize } from "@bbr/types";

/**
 * Size of the space along one axis.
 * A named size — the matching size of Bulma (`small` is 0.75rem, `normal` 1rem, `medium` 1.25rem,
 * `large` 1.5rem by default; the tokens `--bbr-space-small`, `-normal`, `-medium`, `-large`) —
 * a number of pixels or a CSS value used as is
 */
export type SpaceSize =
    | ElementSize
    | number
    | string;

/** Empty block that pushes the neighbouring elements apart with its own size */
export type SpaceProps = BaseElementProps & {
    /**
     * Height of the space.
     * Without it the space has no height of its own: in a flex row with the default alignment
     * it is as tall as the row
     */
    h?: SpaceSize;

    /**
     * Width of the space.
     * Takes effect where the width of an element counts — in a flex row, in a grid;
     * in a text flow an empty block breaks the line instead of adding a gap.
     * Without it the space has no width of its own
     */
    w?: SpaceSize;
};
