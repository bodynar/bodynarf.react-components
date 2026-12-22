import { describe, expect, it } from "vitest";

import { generatePageNumbers } from "./utils";

describe("generatePageNumbers", () => {
    it("in the middle of the pages: the current page with the given amount on each side", () => {
        expect(generatePageNumbers(50, 100, 3)).toEqual([47, 48, 49, 50, 51, 52, 53]);
    });

    it("at the first page: the window keeps its size and grows to the right", () => {
        expect(generatePageNumbers(1, 100, 3)).toEqual([1, 2, 3, 4, 5, 6, 7]);
        expect(generatePageNumbers(2, 100, 3)).toEqual([1, 2, 3, 4, 5, 6, 7]);
    });

    it("at the last page: the window keeps its size and grows to the left", () => {
        expect(generatePageNumbers(100, 100, 3)).toEqual([94, 95, 96, 97, 98, 99, 100]);
        expect(generatePageNumbers(99, 100, 3)).toEqual([94, 95, 96, 97, 98, 99, 100]);
    });

    it("does not go beyond the pages: fewer pages than the window gives every page", () => {
        expect(generatePageNumbers(2, 4, 3)).toEqual([1, 2, 3, 4]);
        expect(generatePageNumbers(1, 1, 3)).toEqual([1]);
    });

    it("with the size 0: the current page alone", () => {
        expect(generatePageNumbers(5, 10, 0)).toEqual([5]);
        expect(generatePageNumbers(1, 10, 0)).toEqual([1]);
    });

    it.each([
        [0, 10, 3],
        [1, 0, 3],
        [11, 10, 3],
        [5, 10, -1]
    ])("returns nothing for the page %i of %i with the size %i", (page, count, size) => {
        expect(generatePageNumbers(page, count, size)).toEqual([]);
    });

    it("gives every page of a long list the same amount of numbers, in order and with itself", () => {
        const windows = Array.from({ length: 100 }, (_, index) => generatePageNumbers(index + 1, 100, 3));

        expect(windows.every((numbers) => numbers.length === 7)).toBe(true);
        expect(windows.every((numbers, index) => numbers.includes(index + 1))).toBe(true);
        expect(windows.every((numbers) => numbers.every((page, index) => index === 0 || page > numbers[index - 1]!))).toBe(true);
    });
});
