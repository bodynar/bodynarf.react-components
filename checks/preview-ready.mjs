import { expect } from "@playwright/test";
import assert from "node:assert/strict";
import { configs } from "../src/shared/components/docPage/configs.ts";
export async function previewReady(preview, name) {
    assert.ok(Object.hasOwn(configs, name), "Missing Sandbox configuration for " + name);
    await expect(preview).toHaveAttribute("data-component", name);
    await preview.locator(":scope > *").first().waitFor({ state: "attached" });
    const isolated = Boolean(configs[name].isolated);
    const frame = preview.locator(":scope > iframe");
    await expect(frame, "Unexpected preview isolation for " + name).toHaveCount(Number(isolated));
    if (!isolated) return;
    await expect(frame, "Preview title for " + name).toHaveAttribute("title", "Isolated preview");
    await frame.contentFrame().locator("#preview > *").first().waitFor({ state: "attached" });
}
