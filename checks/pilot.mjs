import { check } from "./browser.mjs";
import { standalone } from "./standalone.mjs";
import { pilot, exercise } from "./pilot-actions.mjs";
import assert from "node:assert/strict";

const files = {};
await check(async (page, base) => {
    await page.context().grantPermissions(["clipboard-read", "clipboard-write"], { origin: new URL(base).origin });
    for (const [id, path] of Object.entries(pilot)) {
        await page.goto(base + "#/" + path + "?tab=api");
        await page.getByRole("heading", { level: 2, name: id, exact: true }).waitFor();
        await page.getByRole("tab", { name: "Sandbox", exact: true }).click();
        const props = page
            .locator("details")
            .filter({ has: page.locator("summary", { hasText: "Properties" }) })
            .first();
        const view =
            id === "ModalWrapper" ? page.frameLocator("iframe") : page.getByRole("region", { name: "Preview" });
        const code = page.locator("details pre").first();
        await code.waitFor();
        const initial = await code.innerText();
        const change = {
            Button: ["input[type=text]", "Publish"],
            Color: ["input[type=color]", "#336699"],
            Dropdown: ["input[type=text]", "Select city"],
            ModalWrapper: ["input[type=text]", "New task"],
            ComplexTable: ["input[type=number]", "1"]
        }[id];
        assert.ok(change, "Missing pilot change for " + id);
        const [selector, value] = change;
        await props.locator(selector).first().fill(value);
        await exercise(view, id, true);
        await page.getByTitle("Copy to clipboard tsx code").first().click();
        await page.getByText("Copied!", { exact: true }).first().waitFor();
        files[id] = (await page.evaluate(() => navigator.clipboard.readText())).replaceAll("\r", "");
        assert.ok(files[id].includes(value));
        await page.getByRole("button", { name: "Reset", exact: true }).click();
        await exercise(view, id);
        await page.waitForFunction(
            (expected) => document.querySelector("details pre")?.innerText === expected,
            initial
        );
        assert.equal(await code.innerText(), initial);
        console.log(id, "live OK");
    }
});
await standalone(files, (page, id) => exercise(page, id, true));
