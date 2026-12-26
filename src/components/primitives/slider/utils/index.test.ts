import { describe, expect, it } from "vitest";

import { normalizeSliderValue } from "./index";

describe("normalizeSliderValue", () => {
    it("keeps the value that is inside the range and on the step grid", () => {
        expect(normalizeSliderValue(40, 0, 100, 10)).toBe(40);
        expect(normalizeSliderValue(5, 0, 100, 1)).toBe(5);
    });

    it("returns the boundary for a value outside the range", () => {
        expect(normalizeSliderValue(300, 0, 200, 10)).toBe(200);
        expect(normalizeSliderValue(-50, 0, 200, 10)).toBe(0);
    });

    it("keeps the boundary as it is when the boundary is off the step grid", () => {
        expect(normalizeSliderValue(200, 0, 195, 10)).toBe(195);
        expect(normalizeSliderValue(0, 5, 195, 10)).toBe(5);
    });

    it("stays inside the range for a value next to an off-grid boundary", () => {
        expect(normalizeSliderValue(194, 0, 195, 10)).toBe(190);
        expect(normalizeSliderValue(194.9, 0, 195, 10)).toBe(190);
    });

    it.each([
        [12, 10],
        [15, 20],
        [14, 10],
        [16, 20]
    ])("moves %i to the nearest step value %i", (value, expected) => {
        expect(normalizeSliderValue(value, 0, 100, 10)).toBe(expected);
    });

    it("counts the steps from the minimum, not from zero", () => {
        expect(normalizeSliderValue(7, 5, 20, 5)).toBe(5);
        expect(normalizeSliderValue(9, 5, 20, 5)).toBe(10);
    });

    it("leaves no floating point error", () => {
        expect(normalizeSliderValue(0.75, 0.1, 1, 0.2)).toBe(0.7);
    });

    it("uses the step of 1 when the step is not a positive number", () => {
        expect(normalizeSliderValue(12.6, 0, 100, 0)).toBe(13);
        expect(normalizeSliderValue(12.6, 0, 100, Number.NaN)).toBe(13);
    });

    it("returns the minimum for a NaN value or an empty range", () => {
        expect(normalizeSliderValue(Number.NaN, 0, 100, 10)).toBe(0);
        expect(normalizeSliderValue(50, 100, 100, 10)).toBe(100);
        expect(normalizeSliderValue(50, 100, 0, 10)).toBe(100);
    });
});

it("uses the default step for an infinite step", () => {
    expect(normalizeSliderValue(42.4, 0, 100, Infinity)).toBe(42);
});
