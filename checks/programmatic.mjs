import { preview } from "../scripts/preview.mjs";
import { readFileSync } from "node:fs";
import { check } from "./browser.mjs";
import assert from "node:assert/strict";
const { version } = JSON.parse(readFileSync("public/api-metadata.json"));
const request = {
    version,
    exportName: "Button",
    scenario: "confirm",
    values: { caption: "Publish", rounded: false }
};
assert.throws(() => preview({ ...request, version: "invalid" }), /Unknown version/);
assert.throws(() => preview({ ...request, values: { onClick: "alert(1)" } }), /cannot be shared/);
assert.throws(() => preview({ ...request, values: { caption: "private text" } }), /cannot be shared/);
assert.throws(() => preview({ version, exportName: "Password", values: { value: "abc" } }), /cannot be shared/);
await check(async (page, base) => {
    await page.context().grantPermissions(["clipboard-read", "clipboard-write"], { origin: new URL(base).origin });
    const { url, tsx } = preview(request, base);
    await page.goto(url);
    const view = page.getByRole("region", { name: "Preview" });
    await page.getByText("Shared settings applied.").waitFor();
    await view.getByRole("button", { name: "Publish" }).waitFor();
    assert.equal(await view.locator(".is-rounded").count(), 0);
    await page.getByTitle("Copy to clipboard tsx code").first().click();
    await page.getByText("Copied!", { exact: true }).waitFor();
    assert.equal(
        (await page.evaluate(() => navigator.clipboard.readText())).replaceAll("\r", ""),
        tsx.replaceAll("\r", "")
    );
    for (const width of [390, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        await view.screenshot({ path: "test-results/programmatic-" + width + ".png" });
    }
    await page.getByRole("button", { name: "Reset", exact: true }).click();
    await view.getByText("Save").waitFor();
    await page.getByText("Shared settings applied.").waitFor({ state: "hidden" });
    await page.goto(preview({ version, exportName: "ModalWrapper", scenario: "details" }, base).url);
    const frame = view.frameLocator("iframe");
    await frame.getByText("Open dialog").click();
    await frame.getByRole("dialog", { name: "Details" }).waitFor();
    assert.equal(await page.getByRole("dialog").count(), 0);
    await page.getByRole("textbox", { name: "title", exact: true }).fill("Renamed");
    await frame.getByRole("dialog", { name: "Renamed" }).waitFor();
    await page.getByRole("button", { name: "Reset", exact: true }).click();
    await frame.getByText("Open dialog").waitFor();
    assert.equal(await frame.getByRole("dialog").count(), 0);
});
