import { check } from "./browser.mjs";
import assert from "node:assert/strict";
await check(async (page, base) => {
    await page.context().grantPermissions(["clipboard-read", "clipboard-write"], { origin: new URL(base).origin });
    await page.goto(base + "#/components/button?tab=sandbox");
    const code = page
        .locator("details")
        .filter({ has: page.locator("summary", { hasText: "Code" }) })
        .first();
    const copy = async () => {
        await code.getByText("Copied!").waitFor({ state: "hidden" });
        await code.getByTitle("Copy to clipboard tsx code").click();
        await code.getByText("Copied!").waitFor();
        return (await page.evaluate(() => navigator.clipboard.readText())).replaceAll("\r", "");
    };
    const caption = page.getByRole("textbox", { name: /caption/i }).first();
    const initial = await copy();
    const text = 'Ship "now" & $&';
    await caption.fill(text);
    await page.getByRole("region", { name: "Preview" }).getByText(text).waitFor();
    assert.ok((await copy()).includes(JSON.stringify(text)));
    await page.getByRole("button", { name: "Reset", exact: true }).click();
    assert.equal(await copy(), initial);
    for (const width of [320, 390, 768, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        for (const path of [
            "components/button",
            "controls/color",
            "components/dropdown",
            "components/complexTable",
            "components/modalWrapper"
        ]) {
            await page.goto(base + "#/" + path + "?tab=sandbox");
            await code.locator("pre").first().waitFor();
            await page.locator("summary").first().scrollIntoViewIfNeeded();
            await page.screenshot({ path: "test-results/" + path.split("/")[1] + width + ".png", fullPage: true });
            assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), path + width);
            await code.getByTitle("Copy to clipboard tsx code").waitFor();
        }
    }
});
