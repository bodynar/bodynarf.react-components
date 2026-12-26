/**
 * Brings a value into the range of the slider and onto its step grid, as the browser treats
 * the value of a range input: a value beyond `min` or `max` becomes that boundary,
 * a value between two steps becomes the nearest one inside the range
 *
 * @param value - Value to bring into order
 * @param min - Minimum of the range
 * @param max - Maximum of the range
 * @param step - Step of the range; `1` when it is not a positive number, as in the browser
 * @returns The value inside the range on the step grid; `min` when the range is empty
 */
export const normalizeSliderValue = (value: number, min: number, max: number, step: number): number => {
    if (Number.isNaN(value) || min >= max) {
        return min;
    }

    const safeStep = Number.isFinite(step) && step > 0 ? step : 1;
    const inRange = Math.min(max, Math.max(min, value));

    // The sum can be off by a floating point error, like 0.7000000000000001 for 0.1 + 3 * 0.2.
    // A boundary that is off the step grid would be rounded beyond the range, so it stays as it is
    return Number(Math.min(max, Math.max(min, min + Math.round((inRange - min) / safeStep) * safeStep)).toPrecision(15));
};
