import { expect, it, vi } from "vitest";

import { mapDataAttributes } from "./dataAttributes";

it("normalizes prefixed keys independently of the browser locale", () => {
    const locale = vi.spyOn(String.prototype, "toLocaleLowerCase").mockImplementation(function (this: string) {
        return this.toLowerCase().replaceAll("i", "ı");
    });
    try {
        expect(mapDataAttributes({ "DATA-ID": 42 })).toEqual({ "data-id": 42 });
    } finally {
        locale.mockRestore();
    }
});
