import { configs } from "../src/shared/components/docPage/configs.ts";
import assert from "node:assert/strict";
import { mkdirSync, readFileSync } from "node:fs";
import { check } from "./browser.mjs";
const { components } = JSON.parse(readFileSync("dist/api-metadata.json"));
const issues = [];
await check(async (page, base) => {
    for (const width of [390, 1440]) {
        const dir = "test-results/visual/" + width + "/";
        mkdirSync(dir, { recursive: true });
        await page.setViewportSize({ width, height: 900 });
        for (const group of ["components", "controls"]) {
            await page.goto(base + "#/" + group);
            await page
                .locator("main h1")
                .filter({ hasText: new RegExp(group, "i") })
                .first()
                .waitFor();
            await page.evaluate(() => document.fonts.ready);
            assert.equal(
                await page
                    .locator('[role="dialog"]:visible,[role="menu"]:visible,.modal.is-active:visible')
                    .evaluateAll((nodes) => nodes.filter((n) => !n.closest('[inert][aria-hidden="true"]')).length),
                0
            );
            assert.equal(await page.evaluate(() => document.body.style.overflow), "");
            await page.screenshot({ path: dir + group + ".png" });
        }
        for (const entry of components) {
            await page.goto(base + "#" + entry.path + "?tab=sandbox");

            const preview = page.getByRole("region", { name: "Preview" });
            await preview.waitFor();
            await page
                .locator("details pre")
                .filter({ hasText: entry.classes ? "animations.scss" : entry.name })
                .first()
                .waitFor();
            await preview.locator(":scope > *").first().waitFor({ state: "attached" });
            if (configs[entry.name]?.isolated)
                await preview
                    .frameLocator('iframe[title="Isolated preview"]')
                    .locator("#preview > *")
                    .first()
                    .waitFor({ state: "attached" });
            await page.evaluate(() => document.fonts.ready);
            const snap = async (suffix) => {
                const overflow = await page.evaluate(
                    () => document.documentElement.scrollWidth - document.documentElement.clientWidth
                );
                if (overflow > 0) issues.push([entry.name, width, overflow]);
                await page.screenshot({
                    path: dir + entry.id + suffix + ".png",
                    fullPage: true,
                    animations: "disabled"
                });
            };
            await snap("");
            const changes = {
                Button: ["input[type=text]", "Publish"],
                Color: ["input[type=color]", "#336699"],
                Dropdown: ["input[type=text]", "Select a person"],
                ModalWrapper: ["input[type=text]", "Project details"],
                ComplexTable: ["input[type=number]", "1"]
            };
            if (Object.hasOwn(changes, entry.name)) {
                const [selector, value] = changes[entry.name];
                const before = await page.locator("details pre").first().innerText();
                await page
                    .locator("details")
                    .filter({ has: page.locator("summary", { hasText: "Properties" }) })
                    .first()
                    .locator(selector)
                    .first()
                    .fill(value);
                if (entry.name === "ModalWrapper")
                    await page.frameLocator("iframe").getByText("Open dialog").click();
                await page.waitForFunction(
                    ({ before, value }) => {
                        const text = document.querySelector("details pre")?.innerText;
                        return !!text && text !== before && text.includes(value);
                    },
                    { before, value }
                );
                await page.getByText("Preparing TSX…", { exact: true }).waitFor({ state: "hidden" });
                await snap("-changed");
            }
            console.log(width, entry.name);
        }
    }
    assert.deepEqual(issues, []);
});
