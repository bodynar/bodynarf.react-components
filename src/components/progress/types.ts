import type { BaseElementProps, ElementColor, SizableElement, StylableElement } from "@bbr/types";

/** Progress component props */
export type ProgressProps = BaseElementProps &
    SizableElement &
    StylableElement & {
        /**
         * Current progress value. The range is set by `min` and `max` (0–100 by default); a value outside
         * it is treated as the nearest end. The text under the bar shows the share of the range, in percent.
         * Works only without `indeterminate` @default 0
         */
        value?: number;

        /**
         * Maximum value of the range (100 by default). A range without room (`max` not greater than `min`)
         * shows the full bar when the value has reached `max` and the empty one otherwise
         */
        max?: number;

        /** Minimum value of the range (0 by default) */
        min?: number;

        /**
         * Element color
         * @deprecated [Will be removed in v1.18] Since v1.16 — use `style` prop instead.
         */
        color?: ElementColor;

        /**
         * Show the value under the bar: the percentage, or the `loadingText` with `indeterminate`
         * (true by default)
         */
        showValue?: boolean;

        /** Is indeterminate loader */
        indeterminate?: boolean;

        /**
         * Text shown instead of the percentage with `indeterminate`.
         * When shown, it also names the bar for assistive technology @default "Loading..."
         */
        loadingText?: string;

        /**
         * Animate the fill inside the current value range.
         * The bar is rendered as a `<div>` instead of the native `<progress>` (true by default)
         */
        animated?: boolean;
    };
