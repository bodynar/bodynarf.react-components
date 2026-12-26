import type { BaseElementProps, SizableElement, StylableElement } from "@bbr/types";

/** Side of the baseline (the flat side of the meter) the arc is drawn on */
export type SemiCircleMeterOrientation =
    /** An arch: the arc rises over the baseline, the caption goes under it */
    | "up"
    /** A bowl: the arc sinks under the baseline, the caption goes over it */
    | "down";

/** End of the arc the fill starts from */
export type SemiCircleMeterFillDirection = "left-to-right" | "right-to-left";

/** SemiCircleMeter component props */
export type SemiCircleMeterProps = BaseElementProps &
    SizableElement &
    StylableElement & {
        /**
         * Current value. Inside the `(min, max)` range the arc is drawn for the exact value.
         * The text in the center always shows the value, outside the range too
         */
        value: number;

        /**
         * Start of the range the arc is drawn for.
         * The arc is empty at or below it; the text still shows the value
         * @default 0
         */
        min?: number;

        /**
         * End of the range the arc is drawn for.
         * The arc is full at or above it; the text still shows the value
         * @default 100
         */
        max?: number;

        /**
         * Step the value changes by. The text shows the value with as many digits after the decimal point
         * as the step has: with the default step it is rounded to an integer
         * @default 1
         */
        step?: number;

        /**
         * Side of the baseline the arc is drawn on: `up` — an arch, the caption goes under it;
         * `down` — a bowl, the caption goes over it
         * @default "up"
         */
        orientation?: SemiCircleMeterOrientation;

        /**
         * End of the arc the fill starts from.
         * Works only while the value is inside the `(min, max)` range: an empty or a full arc looks the same from both ends
         * @default "left-to-right"
         */
        fillDirection?: SemiCircleMeterFillDirection;

        /** CSS color of the background track (overrides the default). */
        trackColor?: string;

        /** Stroke width of the arc and track (in viewBox units). The arc keeps inside the SVG up to `10`. @default 8 */
        strokeWidth?: number;

        /**
         * Caption outside the SVG: under the arc, over it with `orientation="down"`.
         * It also names the meter for assistive technology. Without it the meter has no name
         */
        label?: string;

        /**
         * Value template; `{value}` is replaced with the current value.
         * The text sits inside the arch and has about 70 units of width, six or seven digits:
         * a longer one runs into the arc
         * @default "{value}"
         */
        valueTemplate?: string;

        /**
         * How long the arc takes to grow or shrink to a new value, in milliseconds. `0` changes it at once
         * @default 400
         */
        transitionDuration?: number;
    };
