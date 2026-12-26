import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

function loadProfile() {
    try {
        const profile = JSON.parse(readFileSync(new URL("./baseline.json", import.meta.url), "utf8"));
        assert.deepEqual(profile.bulma, ["0.9.4", "1.0.4"], "Expected the two Bulma versions used by registry.jsx");
        assert.ok(
            Array.isArray(profile.widths) &&
                profile.widths.includes(profile.mobileMaxWidthPx) &&
                profile.widths.includes(profile.mobileMaxWidthPx + 1),
            "Missing typography boundary widths"
        );
        assert.ok(Array.isArray(profile.variants) && profile.variants.includes("default"), "Missing default case");
        return profile;
    } catch (error) {
        throw new Error("Cannot load visual/baseline.json: " + error.message, { cause: error });
    }
}
export const profile = loadProfile();
