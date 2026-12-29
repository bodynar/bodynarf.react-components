import assert from "node:assert/strict";
import { check } from "./browser.mjs";

await check(async (page, base) => {
    for (const width of [320, 390, 768, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        await page.goto(base + "#/components/button#minimal-use");
        await page.locator("#minimal-use").waitFor();
        const example = page.getByRole("tablist", { name: "Example view" }).first();
        await page.waitForURL(/#minimal-use$/);
        for (const name of ["Code", "Result"]) {
            const tab = example.getByRole("tab", { name, exact: true });
            await tab.click();
            await example.getByRole("tab", { name, exact: true, selected: true }).waitFor();
            const panel = await tab.getAttribute("aria-controls");
            assert.ok(panel);
            const content = page.getByRole("tabpanel", { name, exact: true }).filter({ visible: true });
            await page.waitForFunction((id) => document.getElementById(id)?.getClientRects().length > 0, panel);
            assert.ok(await content.evaluateAll((els, id) => els.some((el) => el.id === id), panel));
        }
        await page.reload();
        await page.waitForURL(/#minimal-use$/);
        await page.locator("#minimal-use").waitFor();
        assert.equal(await page.locator("main h1").first().innerText(), "Button", `Reload at ${width}px`);
        await page.screenshot({ path: "test-results/navigation-" + width + ".png" });
        console.log(width, "anchor, reload and Result / Code OK");
    }
});
