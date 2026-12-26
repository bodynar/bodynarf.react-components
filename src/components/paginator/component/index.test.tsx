import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import type { PaginatorProps } from "../types";
import Paginator from "./index";

const defaults: PaginatorProps = { count: 100, currentPage: 1, onPageChange: () => {} };

const render = (props: Partial<PaginatorProps>): string => renderToString(<Paginator {...defaults} {...props} />);

const getPageButtons = (html: string): Array<string> => Array.from(html.matchAll(/data-page="(\d+)"/g), ([, page]) => page as string);

describe("Paginator (server render)", () => {
    it("is rendered from two pages", () => {
        expect(render({ count: 2 })).toContain("bbr-paginator");
    });

    it.each([1, 0])("is not rendered with %i page", (count) => {
        expect(render({ count })).toBe("");
    });

    it("at the first page: seven numbers, then the way to the last page", () => {
        expect(getPageButtons(render({ currentPage: 1 }))).toEqual(["1", "2", "3", "4", "5", "6", "7", "100"]);
    });

    it("in the middle: seven numbers around the current one", () => {
        expect(getPageButtons(render({ currentPage: 50 }))).toEqual(["1", "47", "48", "49", "50", "51", "52", "53", "100"]);
    });

    it("at the last page: the way to the first page, then seven numbers", () => {
        expect(getPageButtons(render({ currentPage: 100 }))).toEqual(["1", "94", "95", "96", "97", "98", "99", "100"]);
    });

    it("nearPagesCount=0: the current page between the first and the last one", () => {
        const html = render({ currentPage: 50, nearPagesCount: 0 });

        expect(getPageButtons(html)).toEqual(["1", "50", "100"]);
        expect(html).toContain("bbr-paginator");
    });

    it("reports the current page", () => {
        expect(render({ currentPage: 50 })).toMatch(/<button[^>]*data-page="50"[^>]*aria-current="page"/);
    });

    it.each([
        [0, "[Paginator] currentPage (0) must be >= 1"],
        [101, "[Paginator] currentPage (101) is greater than count (100)"]
    ] as const)("warns in development and renders nothing with the current page %i", (currentPage, message) => {
        const warn = vi.spyOn(console, "warn").mockImplementation(() => {});

        expect(render({ currentPage })).toBe("");
        expect(warn).toHaveBeenCalledWith(message);

        warn.mockRestore();
    });
});
