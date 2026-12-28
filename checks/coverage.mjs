import { configs } from "../src/shared/components/docPage/configs.ts";
import { check } from "./browser.mjs";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
const { components } = JSON.parse(readFileSync(new URL("../dist/api-metadata.json", import.meta.url)));
assert.ok(Array.isArray(components) && components.length > 0, "Build the site and generate API metadata");
await check(async (page, base) => {
    for (const entry of components) {
        try {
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
            await preview.waitFor();
            const sandbox = page.getByRole("tabpanel", { name: "Sandbox" });
            if (configs[entry.name]?.isolated)
                await preview
                    .frameLocator('iframe[title="Isolated preview"]')
                    .locator("#preview > *")
                    .first()
                    .waitFor({ state: "attached" });
            else await preview.locator(":scope > *").first().waitFor({ state: "attached" });
            await sandbox.locator("details pre").first().waitFor();
            await sandbox.locator("details input, details .bbr-dropdown").first().waitFor({ state: "attached" });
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
