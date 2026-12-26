import type { BaseElementProps, SizableElement } from "@bbr/types";

/** Rating component props */
export type RatingProps = BaseElementProps &
    SizableElement & {
        /**
         * Current rating value, clamped to 0 – `max`. Non-finite values display as zero.
         * Rounded down to a whole star, or to a half-star with `allowHalf`
         */
        value?: number;

        /**
         * Maximum number of stars (1 to 1000 after rounding down). Invalid counts fall back to five.
         * @default 5
         */
        max?: number;

        /**
         * Render in read-only mode: no hover / click interactions, the component leaves the Tab order
         * @default false
         */
        readonly?: boolean;

        /**
         * Allow clearing the rating by clicking the currently selected star.
         * @default true
         */
        clearable?: boolean;

        /**
         * Allow half-star values (0.5 increments).
         * @default false
         */
        allowHalf?: boolean;

        /**
         * Value change handler.
         * Receives the new value: from a click on a star or from the arrows, Home and End on the focused component.
         * A key that keeps the value — an arrow beyond the edge, Home at `0`, End at `max` — reports nothing.
         * Works only without `readonly`: without it the rating behaves exactly as with `readonly`
         */
        onChange?: (value: number) => void;
    };
