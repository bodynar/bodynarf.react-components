import assert from "node:assert/strict";
import { check } from "./browser.mjs";

await check(async (page, base) => {
    for (const width of [320, 390, 768, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        await page.goto(base + "#/components/button#minimal-use");
        await page.locator("#minimal-use").waitFor();
        const example = page.getByRole("tablist", { name: "Example view" }).first();
        await example.getByText("Code").click();
        await example.getByText("Result").click();
        await page.reload();
        await page.locator("#minimal-use").waitFor();
        assert.equal(await page.locator("main h1").first().innerText(), "Button", `Reload at ${width}px`);
        await page.screenshot({ path: "test-results/navigation-" + width + ".png" });
        console.log(width, "anchor, reload and Result / Code OK");
    }
});
