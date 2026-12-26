import { describe, expect, it } from "vitest";

import type { TabItem } from "./types";
import { getActiveTab } from "./utils";

const first: TabItem = { id: "first", caption: "First" };
const second: TabItem = { id: "second", caption: "Second" };

describe("getActiveTab", () => {
    it("returns the tab with the given id", () => {
        expect(getActiveTab([first, second], "second")).toBe(second);
    });

    it.each([undefined, "removed"])("falls back to the first tab without a matching one (%s)", (activeId) => {
        expect(getActiveTab([first, second], activeId)).toBe(first);
    });

    it("returns nothing without items", () => {
        expect(getActiveTab([], "first")).toBeUndefined();
    });
});
