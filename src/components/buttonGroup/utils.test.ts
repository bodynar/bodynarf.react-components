import { describe, expect, it } from "vitest";

import { getItemKey } from "./utils";

describe("buttonGroup utils", () => {
    describe("getItemKey", () => {
        it("the id when it is set", () => {
            expect(getItemKey({ id: "left", title: "Left", caption: "left" }, 3)).toBe("left");
        });

        it("the title without an id", () => {
            expect(getItemKey({ title: "Left", caption: "left" }, 3)).toBe("Left");
        });

        it("the caption without an id and a title", () => {
            expect(getItemKey({ caption: "left" }, 3)).toBe("left");
        });

        it("the position of an icon-only button", () => {
            expect(getItemKey({}, 3)).toBe(3);
        });
    });
});
