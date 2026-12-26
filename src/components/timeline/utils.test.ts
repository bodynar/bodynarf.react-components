import { describe, expect, it } from "vitest";

import { ANIMATION_DELAY_STEP, getAnimationDelays } from "./utils";

describe("getAnimationDelays", () => {
    it("delays the items of the mount one after another, from the first item of the list", () => {
        expect(getAnimationDelays([], ["a", "b", "c"])).toEqual([0, ANIMATION_DELAY_STEP, ANIMATION_DELAY_STEP * 2]);
    });

    it("gives no delay to the items that were on the screen before", () => {
        expect(getAnimationDelays(["a", "b"], ["a", "b"])).toEqual([0, 0]);
    });

    it("counts the delay of the appended items from the first of them, not from their index", () => {
        expect(getAnimationDelays(["a", "b", "c"], ["a", "b", "c", "d", "e"])).toEqual([0, 0, 0, 0, ANIMATION_DELAY_STEP]);
    });

    it("does not animate the items before the appended ones again", () => {
        expect(getAnimationDelays(["a"], ["a", "b", "c", "d"])).toEqual([0, 0, ANIMATION_DELAY_STEP, ANIMATION_DELAY_STEP * 2]);
    });

    it("counts the inserted items in their order among the new ones only", () => {
        expect(getAnimationDelays(["b", "d"], ["a", "b", "c", "d", "e"])).toEqual([
            0,
            0,
            ANIMATION_DELAY_STEP,
            0,
            ANIMATION_DELAY_STEP * 2
        ]);
    });

    it("animates an item that was removed and came back like a new one", () => {
        expect(getAnimationDelays(["a", "c"], ["a", "b", "c", "d"])).toEqual([0, 0, 0, ANIMATION_DELAY_STEP]);
        expect(getAnimationDelays(["a", "b", "c", "d"], ["a", "b", "c"])).toEqual([0, 0, 0]);
    });

    it("keeps the order of the items when the list is reordered without new items", () => {
        expect(getAnimationDelays(["a", "b", "c"], ["c", "a", "b"])).toEqual([0, 0, 0]);
    });

    it("returns nothing for an empty list", () => {
        expect(getAnimationDelays(["a"], [])).toEqual([]);
        expect(getAnimationDelays([], [])).toEqual([]);
    });
});
