import { describe, expect, it } from "vitest";

import { applyMask, getMaskCaret } from "@bbr/utils";

const phone = "+7 (999) 999-99-99";
const phoneDigits = "9123456789";
const formattedPhone = "+7 (912) 345-67-89";

describe("applyMask", () => {
    it("adds the literals of the mask to the accepted characters", () => {
        expect(applyMask(phone, phoneDigits)).toEqual({
            value: formattedPhone,
            rawValue: phoneDigits,
            charIndexes: [4, 5, 6, 9, 10, 11, 13, 14, 16, 17],
            sourceIndexes: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]
        });
    });

    it("accepts an already formatted text again", () => {
        const result = applyMask(phone, formattedPhone);

        expect(result.value).toBe(formattedPhone);
        expect(result.rawValue).toBe(phoneDigits);
        expect(result.sourceIndexes).toEqual(result.charIndexes);
    });

    it("drops the characters that fit no slot", () => {
        const result = applyMask(phone, "9x1y2z3456789");

        expect(result.value).toBe(formattedPhone);
        expect(result.sourceIndexes).toEqual([0, 2, 4, 6, 7, 8, 9, 10, 11, 12]);
    });

    it("adds no literals after the last entered character", () => {
        expect(applyMask(phone, "91")).toEqual({
            value: "+7 (91",
            rawValue: "91",
            charIndexes: [4, 5],
            sourceIndexes: [0, 1]
        });
        expect(applyMask(phone, "").value).toBe("");
    });

    it("takes literals and slots from an array", () => {
        expect(applyMask([/[a-z]/, "-", /[0-9]/], "a1")).toEqual({
            value: "a-1",
            rawValue: "a1",
            charIndexes: [0, 2],
            sourceIndexes: [0, 1]
        });
    });

    it("uses the custom tokens and the transform", () => {
        expect(applyMask("x9", "b2", { x: /[a-z]/ }).value).toBe("b2");
        expect(applyMask("AAA", "abc", undefined, (char) => char.toUpperCase()).value).toBe("ABC");
    });
});

describe("getMaskCaret", () => {
    it("puts the caret at the end of the value after the last character", () => {
        expect(getMaskCaret(applyMask(phone, phoneDigits), phoneDigits.length)).toBe(formattedPhone.length);
        expect(getMaskCaret(applyMask(phone, "+7 (91"), "+7 (91".length)).toBe("+7 (91".length);
    });

    it("puts the caret in front of the first character when nothing precedes it", () => {
        expect(getMaskCaret(applyMask(phone, phoneDigits), 0)).toBe("+7 (".length);
        expect(getMaskCaret(applyMask(phone, ""), 0)).toBe(0);
    });

    it("places the caret after the characters that precede it in the text", () => {
        expect(getMaskCaret(applyMask(phone, formattedPhone), "+7 (91".length)).toBe("+7 (91".length);
        expect(getMaskCaret(applyMask(phone, "+7 (9125) 345-67-89"), "+7 (9125".length)).toBe("+7 (912) 5".length);
    });

    it.each([
        ["a selection in front of a literal was deleted", "+7 (912) -67-89", "+7 (912) ".length, "+7 (912) ".length],
        ["a literal was typed", "+7 (912)) 345-67-89", "+7 (912))".length, "+7 (912) ".length],
        ["a character that fits no slot was typed", "+7 (912x) 345-67-89", "+7 (912x".length, "+7 (912) ".length]
    ])("keeps the caret in front of the next character when %s", (caseName, source, caret, expected) => {
        expect(getMaskCaret(applyMask(phone, source), caret), caseName).toBe(expected);
    });

    it("keeps the caret in front of the character that follows a forward deletion", () => {
        expect(getMaskCaret(applyMask(phone, "+7 (91) 345-67-89"), "+7 (91".length, "forward")).toBe("+7 (91".length);
    });
});

it("treats the optional suffix as one ordered sequence", () => {
    expect(applyMask("9?A9", "55").value).toBe("5");
    expect(applyMask("9?A9", "5A5").value).toBe("5A5");
    expect(applyMask("9? x99", "5").value).toBe("5");
    expect(applyMask("9? x99", "52").value).toBe("5 x2");
});
