import { BaseElementProps, ElementColor, SizableElement, StylableElement } from "@bbr/types";

/** One colored arc of the ring divided into sections. */
export type CircularMeterSection = {
    /** Share of the `[min, max]` range the section fills, in the units of `value`. */
    value: number;

    /** Color of the section. Omitted — the color of the meter. */
    color?: ElementColor;

    /** Tooltip of the section: shown by the browser while the pointer is over it. */
    title?: string;
};

/** Circular progress meter props. */
export type CircularMeterProps =
    & BaseElementProps
    & SizableElement
    & StylableElement
    & {
        /**
         * Current value. The text in the center keeps as many digits after the decimal point as `step` has
         */
        value: number;

        /** Minimum value. @default 0 */
        min?: number;

        /** Maximum value. @default 100 */
        max?: number;

        /**
         * Step of the value. As the step of dragging and the arrow keys it works only with `readonly={false}`;
         * its digits after the decimal point set the precision of the text in the center in both modes
         * @default 1
         */
        step?: number;

        /**
         * Color of the value arc.
         * @deprecated [Will be removed in v1.18] Use `style` prop instead.
         */
        color?: ElementColor;

        /** CSS color of the background track (overrides the default). */
        trackColor?: string;

        /** Stroke width of the arc and track (in viewBox units). @default 8 */
        strokeWidth?: number;

        /** Caption rendered under the value in the center. */
        label?: string;

        /** Value template; `{value}` is replaced with the current value. @default "{value}" */
        valueTemplate?: string;

        /** Read-only mode. When `false` the meter is interactive (drag / arrow keys). @default true */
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
         * Angle the ring is filled from, in degrees clockwise from 12 o'clock: `0` is right, `90` is bottom,
         * `180` is left, `270` is top.
         * Works only in the read-only mode (default): an interactive meter is always filled from the top
         * @default 270
         */
        startAngle?: number;

        /**
         * How long the arc takes to grow or shrink to a new value, in milliseconds. `0` changes it at once
         * @default 400
         */
        transitionDuration?: number;

        /** Called with the new value when the user interacts with the meter. */
        onChange?: (value: number) => void;
    };
