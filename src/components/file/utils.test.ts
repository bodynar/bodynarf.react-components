import { describe, expect, it } from "vitest";

import { DEFAULT_SELECTED_FILE_CAPTION, getButtonCaption } from "./utils";

describe("getButtonCaption", () => {
    const base = { placeholder: "Choose file...", hasSelectedFile: false, displayFileName: false };

    it("shows the placeholder while no file is selected, whatever else is set", () => {
        expect(getButtonCaption(base)).toBe("Choose file...");
        expect(getButtonCaption({ ...base, displayFileName: true })).toBe("Choose file...");
        expect(getButtonCaption({ ...base, fileSelectedCaption: "Pick another" })).toBe("Choose file...");
    });

    it("without the file name: a selected file replaces the placeholder with the default caption", () => {
        expect(getButtonCaption({ ...base, hasSelectedFile: true })).toBe(DEFAULT_SELECTED_FILE_CAPTION);
    });

    it("with the file name shown: a selected file keeps the placeholder", () => {
        expect(getButtonCaption({ ...base, hasSelectedFile: true, displayFileName: true })).toBe("Choose file...");
    });

    it("the caption of the selected file wins over the placeholder, with the file name shown and without it", () => {
        expect(getButtonCaption({ ...base, hasSelectedFile: true, fileSelectedCaption: "Pick another" })).toBe("Pick another");
        expect(getButtonCaption({ ...base, hasSelectedFile: true, displayFileName: true, fileSelectedCaption: "Pick another" })).toBe(
            "Pick another"
        );
    });

    it("an empty caption of the selected file is used as it is: an empty string does not fall back", () => {
        expect(getButtonCaption({ ...base, hasSelectedFile: true, fileSelectedCaption: "" })).toBe("");
    });
});
