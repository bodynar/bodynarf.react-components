import assert from "node:assert/strict";
import { check } from "./browser.mjs";

await check(async (page, base) => {
    for (const [id, label, role] of [
        ["modalWrapper", "Open dialog", "dialog"],
        ["sidePanel", "Open panel", "dialog"],
        ["dropdownMenu", "Open menu", "menu"]
    ]) {
        const url = base + "#/components/" + id + "?tab=sandbox";
        await page.goto(url);
        const frame = page.frameLocator("iframe");
        const trigger = frame.getByRole("button", { name: label });
        const layer = frame.getByRole(role);
        await trigger.waitFor();
        assert.equal(await layer.count(), 0);
        const open = async () => {
            await trigger.click();
            await layer.waitFor();
            assert.equal(await page.locator("body").evaluate((b) => b.style.overflow), "");
            await page.getByRole("button", { name: "Reset", exact: true }).waitFor();
        };
        await open();
        await page.keyboard.press("Escape");
        await layer.waitFor({ state: "hidden" });
        await frame.locator("button:focus").waitFor();
        assert.equal(await trigger.evaluate((b) => b === document.activeElement), true);
        await open();
        await page.getByRole("button", { name: "Reset", exact: true }).click();
        await trigger.waitFor();
        await layer.waitFor({ state: "hidden" });
        await open();
        await page.getByRole("tab", { name: "API", exact: true }).click();
        await page.locator("iframe").waitFor({ state: "detached" });
        await page.goto(url);
        await open();
        await page.goto(base + "#/components/button");
        await page.locator("iframe").waitFor({ state: "detached" });
        assert.equal(await page.locator("body").evaluate((b) => b.style.overflow), "");
        console.log(id, "Escape, focus, reset, tab and route OK");
    }
});
