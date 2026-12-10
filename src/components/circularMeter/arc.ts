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

/** Clamp `value` into the `[min, max]` range. */
export const clamp = (value: number, min: number, max: number): number =>
    Math.min(max, Math.max(min, value));

/**
 * Share of the `[min, max]` range that `value` covers, from `0` to `1`.
 * `0` when the range is empty or reversed
 */
export const getMeterRatio = (value: number, min: number, max: number): number => {
    const range = max - min;

    return range > 0 ? clamp((value - min) / range, 0, 1) : 0;
};

/** Format the value using a `{value}` template. */
export const formatMeterValue = (value: number, template?: string): string =>
    (template ?? "{value}").replace("{value}", Math.round(value).toString());
