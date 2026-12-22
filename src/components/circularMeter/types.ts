import type { BaseElementProps, ElementColor, SizableElement, StylableElement } from "@bbr/types";

/** One colored arc of the ring divided into sections. */
export type CircularMeterSection = {
    /** Share of the `[min, max]` range the section fills, in the units of `value`. */
    value: number;

    /** Color of the section. Omitted or `Default` — the color of the meter. */
    color?: ElementColor;

    /** Tooltip of the section: shown by the browser while the pointer is over it. */
    title?: string;
};

/** Circular progress meter props. */
export type CircularMeterProps = BaseElementProps &
    SizableElement &
    StylableElement & {
        /**
         * Current value. Inside the `(min, max)` range the arc is drawn for the exact value. Outside the range
         * the arc is cut at its edge — empty at or below `min`, full at or above `max` — while the text in the
         * center shows the value itself; `aria-valuenow` is limited to the range. The text keeps as many digits
         * after the decimal point as `step` has: with an integer `step` it is rounded to an integer
         */
        value: number;

        /** Minimum value. @default 0 */
        min?: number;

        /** Maximum value. @default 100 */
        max?: number;

        /**
         * Step of the value: the grid that the drag and the arrow keys report the values of. The grid starts at `min`;
         * `Home` and `End` report `min` and `max` as they are. The digits after the decimal point of the step set
         * the precision of the text in the center in both modes.
         * As a step it works only with `readonly={false}`
         * @default 1
         */
        step?: number;

        /**
         * Color of the value arc.
         * @deprecated [Will be removed in v1.18] Since v1.16 — use `style` prop instead.
         */
        color?: ElementColor;

        /** CSS color of the background track (overrides the default). */
        trackColor?: string;

        /**
         * Stroke width of the arc and track, in viewBox units.
         * Values above `10` are clipped by the `viewBox`: the ring radius leaves room for exactly `10` @default 8
         */
        strokeWidth?: number;

        /**
         * Caption rendered under the value in the center. It names the meter for assistive technology
         */
        label?: string;

        /** Value template; `{value}` is replaced with the current value. @default "{value}" */
        valueTemplate?: string;

        /**
         * Read-only mode: the meter has `role="progressbar"` and does not react to the pointer and the keyboard.
         * `false` enables the interactive mode (`role="slider"`, drag / arrow keys) only together with `onChange`:
         * the parent then updates `value` with what the callback receives @default true
         */
        readonly?: boolean;

        /**
         * Arcs the value is divided into. Each one takes a share of the `[min, max]` range and follows the
         * previous one; the ones that do not fit are cut. The value in the center is displayed as usual.
         * Works only in the read-only mode (default)
         */
        sections?: CircularMeterSection[];

        /**
         * Gap between the neighboring sections, in degrees.
         * Works only with `sections` @default 0
         */
        sectionGap?: number;

        /**
         * Angle the ring is filled from, in degrees clockwise from 3 o'clock (SVG `rotate`): `0` is right,
         * `90` is bottom, `180` is left, `270` is top.
         * Works only in the read-only mode (default): an interactive meter is always filled from the top
         * @default 270
         */
        startAngle?: number;

        /**
         * How long the arc takes to grow or shrink to a new value, in milliseconds. `0` changes it at once
         * @default 400
         */
        transitionDuration?: number;

        /**
         * Called with the new value when the user drags the ring or presses the arrow keys, `Home` or `End`.
         * Works only with `readonly={false}`: the parent stores the value and passes it back in `value`
         */
        onChange?: (value: number) => void;
    };
