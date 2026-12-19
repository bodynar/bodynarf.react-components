import { describe, expect, it } from "vitest";

import { getSettledTrackIndex, isTrackTransitionEnd } from "./utils";

const track = {} as EventTarget;
const icon = {} as EventTarget;

const endEvent = (target: EventTarget, propertyName: string) => ({ target, currentTarget: track, propertyName });

describe("getSettledTrackIndex", () => {
    it("leaves the track where it is on a real slide", () => {
        expect(getSettledTrackIndex(1, 4)).toBe(1);
        expect(getSettledTrackIndex(3, 4)).toBe(3);
    });

    it("moves the track from the clone of the last slide to that slide", () => {
        expect(getSettledTrackIndex(0, 4)).toBe(4);
    });

    it("moves the track from the clone of the first slide to that slide", () => {
        expect(getSettledTrackIndex(5, 4)).toBe(1);
    });
});

describe("isTrackTransitionEnd", () => {
    it("is true for the move of the track", () => {
        expect(isTrackTransitionEnd(endEvent(track, "transform"))).toBe(true);
    });

    it("is false for a transition inside a slide", () => {
        expect(isTrackTransitionEnd(endEvent(icon, "transform"))).toBe(false);
    });

    it("is false for another property of the track", () => {
        expect(isTrackTransitionEnd(endEvent(track, "color"))).toBe(false);
    });
});
