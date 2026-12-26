import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";

const profile = JSON.parse(readFileSync("baseline.json", "utf8"));

for (const width of profile.widths) {
    // At the typography boundary, the full page covers all six text roles.
    const cases = width === 680 || width === 681 ? ["default"] : ["default", "focus", "menu", "compact", "selected"];

    for (const variant of cases) {
        test(`${width} / ${variant}`, async ({ page }, info) => {
            const errors = [];
            page.on("pageerror", (e) => errors.push(e.message));
            await page.setViewportSize({ width, height: profile.height });
            await page.goto(`/?bulma=${info.project.metadata.version}&case=${variant}`);
            await expect(page.locator(".bbr-spinner")).toBeVisible();
            await expect(page.locator("table.bbr-table")).toHaveCount(2);
            await expect(page.locator("[data-page]").first()).toBeVisible();
            await expect(page.locator("[data-bbr-theme]")).toHaveCount(0);

            if (variant === "focus") {
                await page.keyboard.press("Tab");
                await expect(page.getByRole("button", { name: "Create" })).toBeFocused();
            }
            if (variant === "menu") {
                await page.locator(".bbr-dropdown__label").click();
                await expect(page.locator(".dropdown-menu")).toBeVisible();
                await page.mouse.move(0, 0);
            }
            if (variant === "compact") await expect(page.locator("table.is-narrow")).toHaveCount(2);
            if (variant === "selected") await expect(page.locator("tr.is-selected")).toHaveCount(1);

            await page.evaluate(async () => {
                await document.fonts.ready;
                for (const font of ["400 14px Inter", "600 14px Inter", "700 14px Inter", "14px bootstrap-icons"]) {
                    if (!(await document.fonts.load(font)).length) throw new Error("Missing font: " + font);
                }
            });
            expect(errors).toEqual([]);
            await expect(page).toHaveScreenshot(`${width}-${variant}.png`, { fullPage: true });
        });
    }
}
