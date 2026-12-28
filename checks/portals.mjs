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
        const frame = page.frameLocator('iframe[title="Isolated preview"]');
        const trigger = frame.getByRole("button", { name: label });
        const layer = frame.getByRole(role);
        await trigger.waitFor();
        assert.equal(await layer.count(), 0, id + " must start closed");
        const open = async () => {
            await trigger.click();
            await layer.waitFor();
            assert.equal(await page.locator("body").evaluate((b) => b.style.overflow), "");
            await page.getByRole("button", { name: "Reset", exact: true }).waitFor();
        };
        await open();
        await page.keyboard.press("Escape");
        await layer.waitFor({ state: "hidden" });
        await trigger.and(frame.locator(":focus")).waitFor();
        await open();
        await page.getByRole("button", { name: "Reset", exact: true }).click();
        await trigger.waitFor();
        await layer.waitFor({ state: "hidden" });
        await open();
        await page.getByRole("tab", { name: "API", exact: true }).click();
        await page.getByTitle("Isolated preview").waitFor({ state: "detached" });
        await page.goto(url);
        await open();
        await page.goto(base + "#/components/button");
        await page.getByTitle("Isolated preview").waitFor({ state: "detached" });
        assert.equal(await page.locator("body").evaluate((b) => b.style.overflow), "");
        console.log(id, "Escape, focus, reset, tab and route OK");
    }
});
