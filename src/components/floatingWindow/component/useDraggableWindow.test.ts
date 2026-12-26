import { afterEach, describe, expect, it, vi } from "vitest";

import { getViewport } from "@bbr/utils";

import { constrainPosition } from "./useDraggableWindow";

/** A page with a vertical scrollbar: the client size is smaller than the inner one */
const stubPage = (clientWidth: number, clientHeight: number, innerWidth: number, innerHeight: number): void => {
    vi.stubGlobal("document", { documentElement: { clientHeight, clientWidth } });
    vi.stubGlobal("window", { innerHeight, innerWidth });
};

afterEach(() => {
    vi.unstubAllGlobals();
});

describe("getViewport", () => {
    it("leaves the scrollbar out", () => {
        stubPage(100, 50, 117, 50);

        expect(getViewport()).toEqual({ top: 0, left: 0, width: 100, height: 50 });
    });
});

describe("constrainPosition", () => {
    it("keeps the window out of the scrollbar", () => {
        stubPage(100, 50, 117, 50);

        // With the inner width the window would be allowed at 77
        expect(constrainPosition({ top: 999, left: 999 }, { height: 20, width: 40 }, 0)).toEqual({ top: 30, left: 60 });
    });

    it("keeps the gap from every edge while the window fits between the gaps", () => {
        stubPage(100, 50, 117, 50);

        expect(constrainPosition({ top: -5, left: -5 }, { height: 20, width: 40 }, 10)).toEqual({ top: 10, left: 10 });
        expect(constrainPosition({ top: 999, left: 999 }, { height: 20, width: 40 }, 10)).toEqual({ top: 20, left: 50 });
    });

    it("lets a window that does not fit between the gaps reach the edges", () => {
        stubPage(100, 50, 117, 50);

        // Too wide for the gap: the left edge is reachable, the top keeps the gap
        expect(constrainPosition({ top: -5, left: -5 }, { height: 20, width: 120 }, 10)).toEqual({ top: 10, left: 0 });
    });

    it("does not change a position that is inside", () => {
        stubPage(100, 50, 117, 50);

        expect(constrainPosition({ top: 5, left: 5 }, { height: 20, width: 40 }, 0)).toEqual({ top: 5, left: 5 });
    });
});
