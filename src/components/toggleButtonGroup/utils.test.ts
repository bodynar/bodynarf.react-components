import { describe, expect, it, vi } from "vitest";

import {
    isMultipleModeProps,
    isSingleModeProps,
    normalizeValue,
    reportMultipleChange,
    reportSingleChange,
    toggleMultipleValue,
    toggleSingleValue
} from "./utils";
import type { ToggleButtonGroupProps } from "./types";

describe("toggleButtonGroup utils", () => {
    describe("normalizeValue", () => {
        it("an empty list from an unset value", () => {
            expect(normalizeValue(undefined)).toEqual([]);
        });

        it("an empty list from an empty string of the single mode", () => {
            expect(normalizeValue("")).toEqual([]);
        });

        it("a list of one value from a string", () => {
            expect(normalizeValue("bold")).toEqual(["bold"]);
        });

        it("the list itself from an array", () => {
            expect(normalizeValue(["bold", "italic"])).toEqual(["bold", "italic"]);
        });
    });

    describe("mode guards", () => {
        it("the props of the single mode", () => {
            const props: ToggleButtonGroupProps = { mode: "single", items: [] };

            expect(isSingleModeProps(props)).toBe(true);
            expect(isMultipleModeProps(props)).toBe(false);
        });

        it("the props of the multiple mode", () => {
            const props: ToggleButtonGroupProps = { mode: "multiple", items: [] };

            expect(isSingleModeProps(props)).toBe(false);
            expect(isMultipleModeProps(props)).toBe(true);
        });
    });

    describe("toggleSingleValue", () => {
        it.each([true, false])("selects an item that was not selected (deselectable %i)", (deselectable) => {
            expect(toggleSingleValue("left", true, ["right"], deselectable), String(deselectable)).toBe("left");
        });

        it("selects the item when nothing is selected", () => {
            expect(toggleSingleValue("left", true, [], true)).toBe("left");
        });

        it("keeps the selection when the focus moves onto the selected button", () => {
            expect(toggleSingleValue("left", true, ["left"], true)).toBeUndefined();
        });

        it("deselects the selected button of a deselectable group", () => {
            expect(toggleSingleValue("left", false, ["left"], true)).toBe("");
        });

        it("a repeated click on the selected button changes nothing without deselectable", () => {
            expect(toggleSingleValue("left", false, ["left"], false)).toBeUndefined();
        });
    });

    describe("toggleMultipleValue", () => {
        it("adds the item to the end of the selection", () => {
            expect(toggleMultipleValue("bold", true, ["italic"])).toEqual(["italic", "bold"]);
        });

        it("removes the item and keeps the order of the rest", () => {
            expect(toggleMultipleValue("italic", false, ["bold", "italic", "underline"])).toEqual(["bold", "underline"]);
        });

        it("an already selected item is not added twice", () => {
            expect(toggleMultipleValue("bold", true, ["bold", "italic"])).toEqual(["bold", "italic"]);
        });

        it("an item that is not selected is not removed", () => {
            expect(toggleMultipleValue("bold", false, ["italic"])).toEqual(["italic"]);
        });
    });

    describe("reportSingleChange", () => {
        it("passes the value to the handler of the single mode", () => {
            const onChange = vi.fn();
            reportSingleChange({ mode: "single", items: [], onChange }, "left");
            expect(onChange).toHaveBeenCalledExactlyOnceWith("left");
        });

        it("does nothing without a handler", () => {
            expect(() => reportSingleChange({ mode: "single", items: [] }, "")).not.toThrow();
        });
    });

    describe("reportMultipleChange", () => {
        it("passes the list to the handler of the multiple mode", () => {
            const onChange = vi.fn();
            reportMultipleChange({ mode: "multiple", items: [], onChange }, ["left", "right"]);
            expect(onChange).toHaveBeenCalledExactlyOnceWith(["left", "right"]);
        });

        it("does nothing without a handler", () => {
            expect(() => reportMultipleChange({ mode: "multiple", items: [] }, [])).not.toThrow();
        });
    });
});
