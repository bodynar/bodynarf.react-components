import { check } from "./browser.mjs";
import assert from "node:assert/strict";
await check(async (page, base) => {
    const preview = page.getByRole("region", { name: "Preview" });
    const settings = page
        .locator("details")
        .filter({ has: page.locator("summary", { hasText: "Properties" }) })
        .first();
    const go = async (path) => {
        await page.goto(base + "#/" + path + "?tab=sandbox");
        await settings.waitFor();
        await preview.waitFor();
    };
    await go("components/button");
    await settings.getByRole("textbox", { name: "caption" }).fill("");
    await preview.getByRole("status").waitFor();
    await settings.locator("input").nth(1).fill("heart");
    await settings.getByText("heart", { exact: true }).first().click();
    await preview.locator(".bi-heart").waitFor();
    await settings.locator(".bbr-dropdown__label").filter({ hasText: "Default" }).first().click();
    await settings.getByText("danger", { exact: true }).first().click();
    await preview.locator(".is-danger").waitFor();
    await settings.getByText("rounded", { exact: true }).click();
    await preview.locator(".is-rounded").waitFor();
    await settings.getByRole("button", { name: "Restore default for rounded" }).click();
    await preview.locator(".is-rounded").waitFor({ state: "detached" });
    await go("controls/color");
    await settings.locator("[type=color]").fill("#336699");
    await page.waitForFunction(
        () => document.querySelector("section[aria-label=Preview] input[type=color]")?.value === "#336699"
    );
    await go("components/progress");
    await settings.locator("input[type=number]").fill("0");
    await preview.locator('[aria-valuenow="0"]').waitFor();
    await settings.getByText("indeterminate", { exact: true }).click();
    assert.ok(await settings.locator("input[type=number]").isDisabled());
    await go("components/complexTable");
    await preview.getByText("Ada").waitFor();
    await settings.locator(".bbr-dropdown__label").first().click();
    await settings.getByText("Empty", { exact: true }).first().click();
    await preview.getByText("No records").waitFor();
    await go("components/modalWrapper");
    await settings.locator(".bbr-dropdown__label").first().click();
    await settings.getByText("Details", { exact: true }).first().click();
    const frame = page.frameLocator("iframe");
    await frame.getByText("Open dialog").click();
    await frame.getByText("Owner: Ada").waitFor();
    console.log("Editor interactions passed");
});
