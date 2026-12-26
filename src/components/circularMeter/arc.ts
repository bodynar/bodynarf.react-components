/**
 * Horizontal center of the SVG (`viewBox` `0 0 100 100` for the ring, `0 0 100 50` for the half-ring).
 * It is the vertical center of the ring too
 */
export const CENTER = 50;

/** Arc radius (leaves room for the stroke width). */
export const RADIUS = 45;

/** Arc circumference (2πr). */
export const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

/** Default stroke width in viewBox units. */
export const DEFAULT_STROKE_WIDTH = 8;

/** Default angle the ring is filled from, in degrees clockwise from 3 o'clock: `270` is the top. */
export const DEFAULT_START_ANGLE = 270;

/** Default duration of the arc transition, in milliseconds. */
export const DEFAULT_TRANSITION_DURATION = 400;

/** Clamp `value` into the `[min, max]` range. */
export const clamp = (value: number, min: number, max: number): number => Math.min(max, Math.max(min, value));

/**
 * Share of the `[min, max]` range that `value` covers, from `0` to `1`.
 * `0` when the range is empty or reversed
 */
export const getMeterRatio = (value: number, min: number, max: number): number => {
    const range = max - min;

    return range > 0 ? clamp((value - min) / range, 0, 1) : 0;
};

/** Start and length of one arc of the ring, in degrees clockwise from 3 o'clock (SVG `rotate`) */
export type RingSectionArc = {
    /** Where the stroke of the arc begins. */
    startAngle: number;

    /** What the stroke of the arc spans. */
    angle: number;
};

/**
 * Split the ring into arcs that follow each other, one for every share of it (`0` to `1`).
 * Half of the gap is left on every side of a section. A section that finds no room left in the ring
 * gets no arc
 */
export const getRingSectionArcs = (shares: number[], gap: number): Array<RingSectionArc | undefined> => {
    const halfGap = clamp(gap, 0, 360) / 2;
    let filled = 0;

    return shares.map((share) => {
        const span = Math.max(0, Math.min(share * 360, 360 - filled));
        const arc: RingSectionArc | undefined =
            span > 0 ? { startAngle: filled + halfGap, angle: Math.max(0, span - halfGap * 2) } : undefined;

        filled += span;
        return arc;
    });
};

/** Number of digits after the decimal point that `number` has */
const countDecimals = (number: number): number => {
    const [digits, exponent = "0"] = String(number).split("e");

    return Math.max(0, (digits?.split(".")[1]?.length ?? 0) - Number(exponent));
};

/** The value with no more digits after the decimal point than `precision` has */
const fixPrecision = (value: number, precision: number): number => Number(value.toFixed(Math.min(precision, 15)));

/**
 * The point of the step grid nearest to `value`. The grid starts at `min` and goes by `step` from it, so the drag
 * and the arrow keys report the same values. A value outside the `[min, max]` range is taken to the edge of it first.
 * The result keeps the digits after the decimal point of `step` and `min`, so the sums of the step carry no noise
 */
export const snapMeterValue = (value: number, min: number, max: number, step: number): number => {
    const limited = clamp(value, min, max);

    if (!(step > 0) || !Number.isFinite(step)) {
        return limited;
    }

    const stepIndex = Math.round((limited - min) / step);

    const snapped = fixPrecision(min + stepIndex * step, Math.max(countDecimals(step), countDecimals(min)));

    return clamp(snapped, min, max);
};

/**
 * Format the value using a `{value}` template. The value keeps as many digits after the decimal point as
 * `step` has; an integer `step` rounds it to an integer
 */
export const formatMeterValue = (value: number, template?: string, step = 1): string => {
    const decimals = Math.min(countDecimals(step), 15);
    const text = (decimals > 0 ? Number(value.toFixed(decimals)) : Math.round(value)).toString();

    return (template ?? "{value}").replace("{value}", text);
};
