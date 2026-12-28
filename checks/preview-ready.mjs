import { expect } from "@playwright/test";
import assert from "node:assert/strict";
import { configs } from "../src/shared/components/docPage/configs.ts";
export async function previewReady(preview, name) {
    assert.ok(Object.hasOwn(configs, name), "Missing Sandbox configuration for " + name);
    await expect(preview).toHaveAttribute("data-component", name);
    await preview.locator(":scope > *").first().waitFor({ state: "attached" });
    const isolated = Boolean(configs[name].isolated);
    assert.equal(
        await preview.locator(":scope > iframe").count(),
        Number(isolated),
        "Unexpected preview isolation for " + name
    );
    if (isolated)
        await preview
            .frameLocator('iframe[title="Isolated preview"]')
            .locator("#preview > *")
            .first()
            .waitFor({ state: "attached" });
}
