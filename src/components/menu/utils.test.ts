import { describe, expect, it } from "vitest";

import { getSectionKey } from "./utils";

describe("menu utils", () => {
    describe("getSectionKey", () => {
        it("the id when it is set", () => {
            expect(getSectionKey({ id: "main", label: "Main", items: [] }, 1)).toBe("main");
        });

        it("the label without an id", () => {
            expect(getSectionKey({ label: "Main", items: [] }, 1)).toBe("Main");
        });

        it("the position of a section without a label", () => {
            expect(getSectionKey({ items: [] }, 1)).toBe(1);
        });
    });
});
