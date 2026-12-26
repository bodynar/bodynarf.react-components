import { describe, expect, it } from "vitest";

import { snapMeterValue } from "./arc";

describe("snapMeterValue", () => {
    it("returns the value that already stands on the grid", () => {
        expect(snapMeterValue(40, 0, 100, 10)).toBe(40);
    });

    it("moves the value to the nearest point of the grid", () => {
        expect(snapMeterValue(46, 0, 100, 10)).toBe(50);
        expect(snapMeterValue(44, 0, 100, 10)).toBe(40);
    });

    it("keeps the value inside the range", () => {
        expect(snapMeterValue(-20, 0, 100, 10)).toBe(0);
        expect(snapMeterValue(0, 0, 100, 10)).toBe(0);
        expect(snapMeterValue(120, 0, 100, 10)).toBe(100);
    });

    it("counts the grid from `min`, not from zero", () => {
        expect(snapMeterValue(5, 5, 55, 10)).toBe(5);
        expect(snapMeterValue(14, 5, 55, 10)).toBe(15);
        expect(snapMeterValue(52, 5, 55, 10)).toBe(55);
    });

    it("leaves no floating noise after ten steps", () => {
        let value = 0;

        for (let index = 0; index < 10; index++) {
            value = snapMeterValue(value + 0.1, 0, 100, 0.1);
        }

        expect(value).toBe(1);
    });

    it("keeps the digits of `min` when the step has fewer", () => {
        expect(snapMeterValue(1.5, 0.5, 10, 1)).toBe(1.5);
    });

    it("leaves the value as it is for a step that is not a positive number", () => {
        expect(snapMeterValue(37, 0, 100, 0)).toBe(37);
        expect(snapMeterValue(37, 0, 100, Number.NaN)).toBe(37);
    });
});

it("keeps rounded values in range even when the last step would overshoot", () => {
    expect(snapMeterValue(99, 0, 100, 15)).toBe(100);
    expect(snapMeterValue(0.00000032, 0, 1, 1e-7)).toBe(0.0000003);
});
