import { check } from "./browser.mjs";
import assert from "node:assert/strict";
await check(async (page, base) => {
    await page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
    const go = (path) => page.goto(base + "#/components/" + path);
    await go("button?tab=api");
    const row = page
        .locator("tbody tr")
        .filter({ has: page.getByText("style", { exact: true }) })
        .first();
    await row.locator("summary").click();
    await row.getByText("primary", { exact: true }).waitFor();
    await row.getByText("Example", { exact: true }).click();
    await page.locator("#style").waitFor();
    assert.ok(page.url().endsWith("#style"));
    await go("button?tab=api");
    await page.getByText("BaseElementProps", { exact: true }).first().click();
    await page.waitForURL(/props\/base/);
    await go("button?tab=sandbox");
    const preview = page.getByRole("region", { name: "Preview" });
    await preview.getByRole("button").click();
    await page.locator("details ol li").filter({ hasText: "1. onClick" }).waitFor();
    await page.getByText("Clear events", { exact: true }).click();
    assert.equal(await page.locator("details ol li").count(), 0);
    await page.getByLabel("Scenario").selectOption("confirm");
    await page.getByText("rounded", { exact: true }).first().click();
    await preview.getByText("Confirm", { exact: true }).waitFor();
    const copyLink = async () => {
        await page.getByRole("button", { name: "Copy link", exact: true }).click();
        await page.getByRole("button", { name: "Copied", exact: true }).waitFor();
        return await page.evaluate(() => navigator.clipboard.readText());
    };
    const link = await copyLink();
    const fresh = await page.context().newPage();
    await fresh.goto(link);
    await fresh.getByText("Shared settings applied.").waitFor();
    await fresh.getByRole("region", { name: "Preview" }).locator(".is-success:not(.is-rounded)").waitFor();
    assert.equal(
        await fresh.locator("details pre").first().innerText(),
        await page.locator("details pre").first().innerText()
    );
    await fresh.close();
    await page.getByRole("textbox", { name: "caption" }).fill("abc-priv");
    assert.ok(!(await copyLink()).includes("abc-priv"));
    await go("button?tab=sandbox&v=0.1&props=bad");
    await preview.getByText("Save").waitFor();
    await go("modalWrapper?tab=sandbox");
    const frame = page.frameLocator("iframe");
    await frame.getByText("Open dialog").click();
    await page.keyboard.press("Escape");
    await page.locator("details ol li").filter({ hasText: "onCloseClick" }).waitFor();
});
