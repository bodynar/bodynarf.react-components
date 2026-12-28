import { check } from "./browser.mjs";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
const { components } = JSON.parse(readFileSync("public/api-metadata.json"));
await check(async (page, base) => {
    for (const entry of components) {
        await page.goto(base + "#" + entry.path + "?tab=api");
        await page
            .getByRole("heading", {
                level: 2,
                name: entry.classes ? "Animation classes" : entry.name,
                exact: true
            })
            .waitFor();
        const tabs = page.getByRole("tablist", { name: "Component reference" });
        await tabs.getByRole("tab", { name: "Sandbox" }).click();
        const preview = page.getByRole("region", { name: "Preview" });
        try {
            await preview.waitFor();
            if (await preview.locator("iframe").count())
                await preview
                    .frameLocator("iframe")
                    .locator("#preview > *")
                    .first()
                    .waitFor({ state: "attached" });
            else await preview.locator(":scope > *").first().waitFor({ state: "attached" });
            await page.locator("details pre").first().waitFor();
            assert.ok((await page.locator("details input, details .bbr-dropdown").count()) > 0, entry.name);
            assert.equal(await page.getByRole("dialog").count(), 0, entry.name);
            console.log(entry.name, "OK");
        } catch (e) {
            console.error(
                entry.name,
                await page
                    .locator("main")
                    .innerText()
                    .then((s) => s.slice(0, 200))
                    .catch(() => "No page content")
            );
            throw e;
        }
    }
});
