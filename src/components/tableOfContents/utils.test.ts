import { describe, expect, it } from "vitest";

import { getScrollBehavior, getScrollPosition, isScrolledToEnd, isScrollContainer, pickActiveAnchor, type SectionPosition } from "./utils";

const sections = (tops: Array<[string, number]>): SectionPosition[] => tops.map(([anchor, top]) => ({ anchor, top }));

describe("pickActiveAnchor", () => {
    it("returns nothing without sections", () => {
        expect(pickActiveAnchor([], 300, false)).toBeNull();
    });

    it("takes the last section whose top has passed the line", () => {
        const list = sections([
            ["#a", -500],
            ["#b", 120],
            ["#c", 450]
        ]);

        expect(pickActiveAnchor(list, 300, false)).toBe("#b");
    });

    it("returns nothing when the first section is still below the line", () => {
        expect(pickActiveAnchor(sections([["#a", 450]]), 300, false)).toBeNull();
    });

    it("keeps the section when the line is exactly on its top edge", () => {
        expect(pickActiveAnchor(sections([["#a", 300]]), 300, false)).toBe("#a");
    });

    it("takes the last section at the end of the scroll, though its top has not passed the line", () => {
        const list = sections([
            ["#a", -900],
            ["#b", 600]
        ]);

        expect(pickActiveAnchor(list, 300, true)).toBe("#b");
        expect(pickActiveAnchor(list, 300, false)).toBe("#a");
    });

    it("prefers the section closer to the line when the list is not in the order of the page", () => {
        expect(
            pickActiveAnchor(
                sections([
                    ["#a", 250],
                    ["#b", 100]
                ]),
                300,
                false
            )
        ).toBe("#a");
    });
});

describe("isScrolledToEnd", () => {
    it("is false in the middle of the scroll", () => {
        expect(isScrolledToEnd(200, 600, 2000)).toBe(false);
    });

    it("is true within two pixels of the end", () => {
        expect(isScrolledToEnd(1398, 600, 2000)).toBe(true);
        expect(isScrolledToEnd(1397, 600, 2000)).toBe(false);
    });

    it("is false for content that fits without scrolling", () => {
        expect(isScrolledToEnd(0, 600, 600)).toBe(false);
    });
});

describe("isScrollContainer", () => {
    it("is true for overflowing content in an element that lets it scroll", () => {
        expect(isScrollContainer("auto", 2000, 600)).toBe(true);
        expect(isScrollContainer("scroll", 2000, 600)).toBe(true);
    });

    it("is false for content that fits: the element does not scroll, whatever is above it does", () => {
        expect(isScrollContainer("auto", 600, 600)).toBe(false);
        expect(isScrollContainer("scroll", 600, 600)).toBe(false);
    });

    it("is false for an element that keeps its content in place", () => {
        expect(isScrollContainer("visible", 2000, 600)).toBe(false);
        expect(isScrollContainer("hidden", 2000, 600)).toBe(false);
        expect(isScrollContainer("clip", 2000, 600)).toBe(false);
    });
});

describe("getScrollPosition", () => {
    it("leaves the offset above the target", () => {
        expect(getScrollPosition(700, 100, 1200, 80)).toBe(1720);
    });

    it("counts from the container, not from the page", () => {
        expect(getScrollPosition(700, 100, 0, 0)).toBe(600);
        expect(getScrollPosition(700, 100, 50, 0)).toBe(650);
    });
});

describe("getScrollBehavior", () => {
    it("animates by default and not with reduced motion", () => {
        expect(getScrollBehavior(false)).toBe("smooth");
        expect(getScrollBehavior(true)).toBe("instant");
    });
});
