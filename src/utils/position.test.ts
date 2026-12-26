import { describe, expect, it } from "vitest";

import { calculatePosition } from "@bbr/utils";

/** Window of a laptop: wider than tall */
const VIEWPORT = { top: 0, left: 0, width: 1280, height: 720 };

/** A field of 200×40 standing after a 600px wide element of a flex row with a 1rem gap */
const FIELD_IN_FLEX_ROW = { top: 200, left: 616, width: 200, height: 40 };

/** Panel of the calendar: wider than its field */
const CALENDAR = { width: 258, height: 340 };

describe("calculatePosition", () => {
    it("centers the element on the anchor below it", () => {
        expect(
            calculatePosition({
                anchor: FIELD_IN_FLEX_ROW,
                floating: CALENDAR,
                viewport: VIEWPORT,
                placement: "bottom"
            })
        ).toEqual({ top: 248, left: 587, placement: "bottom", maxHeight: null, arrowOffset: 129 });
    });

    it("keeps the element inside the viewport by its width, whatever the height of the viewport", () => {
        const params = { anchor: FIELD_IN_FLEX_ROW, floating: CALENDAR, placement: "bottom" as const };

        // The wide window: the field stands at the right half of it, the panel fits centered on the field
        expect(calculatePosition({ ...params, viewport: VIEWPORT }).left).toBe(587);

        // The tall narrow window: the same field does not fit, the panel moves to the right edge of the viewport
        expect(calculatePosition({ ...params, viewport: { top: 0, left: 0, width: 720, height: 1280 } }).left).toBe(454);
    });

    it("moves the element along the anchor near the edges of the viewport", () => {
        const nearRightEdge = calculatePosition({
            anchor: { ...FIELD_IN_FLEX_ROW, left: 1100 },
            floating: CALENDAR,
            viewport: VIEWPORT,
            placement: "bottom"
        });
        const partlyScrolledOut = calculatePosition({
            anchor: { ...FIELD_IN_FLEX_ROW, left: -20 },
            floating: CALENDAR,
            viewport: VIEWPORT,
            placement: "bottom"
        });

        // The center of the anchor is at 1200: the panel would end at 1329, past the 1280 of the viewport
        expect(nearRightEdge).toMatchObject({ left: 1014, arrowOffset: 186 });

        // The center of the anchor is at 80: the panel would start at -49
        expect(partlyScrolledOut).toMatchObject({ left: 8, arrowOffset: 72 });
    });

    it("leaves the element on the anchor when the shift is off", () => {
        const position = calculatePosition({
            anchor: { ...FIELD_IN_FLEX_ROW, left: 1100 },
            floating: CALENDAR,
            viewport: VIEWPORT,
            placement: "bottom",
            shift: false
        });

        expect(position).toMatchObject({ left: 1071, arrowOffset: 129 });
    });

    it("flips the element above the anchor when there is no room below", () => {
        // The field ends at 640: 64px below it, 584px above
        const position = calculatePosition({
            anchor: { ...FIELD_IN_FLEX_ROW, top: 600 },
            floating: CALENDAR,
            viewport: VIEWPORT,
            placement: "bottom"
        });

        expect(position).toMatchObject({ top: 252, placement: "top", maxHeight: null });
    });

    it("limits the height when the element fits on neither side and keeps the limited element next to the anchor", () => {
        // The window is 300px high, the field takes 140 to 180: 104px below, 124px above
        const position = calculatePosition({
            anchor: { ...FIELD_IN_FLEX_ROW, top: 140 },
            floating: CALENDAR,
            viewport: { top: 0, left: 0, width: 1280, height: 300 },
            placement: "bottom"
        });

        // The panel opens upward: its 124px end 8px above the field
        expect(position).toMatchObject({ top: 8, placement: "top", maxHeight: 124 });

        // The same window, the field takes 20 to 60: 224px below, only 4px above
        const below = calculatePosition({
            anchor: { ...FIELD_IN_FLEX_ROW, top: 20 },
            floating: CALENDAR,
            viewport: { top: 0, left: 0, width: 1280, height: 300 },
            placement: "bottom"
        });

        // The panel opens downward from the field and is cut to the room left
        expect(below).toMatchObject({ top: 68, placement: "bottom", maxHeight: 224 });
    });

    it("keeps the element inside the viewport by its height when it stands next to the anchor", () => {
        // The center of the field is at 620: the panel of 300px would end at 950, past the 720 of the viewport
        const position = calculatePosition({
            anchor: { ...FIELD_IN_FLEX_ROW, top: 600 },
            floating: { width: 200, height: 300 },
            viewport: VIEWPORT,
            placement: "right"
        });

        expect(position).toEqual({ top: 412, left: 824, placement: "right", maxHeight: null, arrowOffset: 208 });
    });

    it("keeps a menu opened at the pointer inside the viewport", () => {
        const position = calculatePosition({
            anchor: { top: 100, left: 1250, width: 0, height: 0 },
            floating: { width: 180, height: 200 },
            viewport: VIEWPORT,
            placement: "bottom",
            align: "start"
        });

        expect(position).toEqual({ top: 108, left: 1092, placement: "bottom", maxHeight: null, arrowOffset: 158 });
    });
});
