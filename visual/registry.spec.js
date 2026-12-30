import { test, expect } from "@playwright/test";
import { profile } from "./profile.js";

test("Dropdown rejects missing and unsupported Bulma versions before marking the registry ready", async ({ page }) => {
    const root = page.locator("main");
    for (const order of ["0", "1"]) {
        const url = "/?case=dropdown&bulmaLast=" + order;
        await page.goto(url);
        await expect(root).toContainText("Expected a supported Bulma version, received missing");
        expect(await root.getAttribute("data-bulma")).toBeNull();

        await page.goto(url + "&bulma=invalid");
        await expect(root).toContainText('Expected a supported Bulma version, received "invalid"');
        expect(await root.getAttribute("data-bulma")).toBeNull();
    }
});

for (const width of profile.widths) {
    // At the typography boundary, the full page covers all six text roles.
    const cases = width === profile.mobileMaxWidthPx || width === profile.mobileMaxWidthPx + 1 ? ["default"] : profile.variants;

    for (const variant of cases) {
        test(`${width} / ${variant}`, async ({ page }, info) => {
            const errors = [];
            const bulma = info.project.metadata.version;
            expect(profile.bulma).toContain(bulma);
            const url = new URLSearchParams({ bulma, case: variant });
            page.on("pageerror", (e) => errors.push(e.message));
            await page.setViewportSize({ width, height: profile.height });
            page.on("console", (msg) => {
                if (msg.type() === "error") errors.push(msg.text());
            });
            try {
                const response = await page.goto("/?" + url);
                expect(response?.ok(), "Registry returned HTTP " + response?.status()).toBe(true);
                await expect(page.locator("main")).toHaveAttribute("data-bulma", bulma);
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

                await page.evaluate(async (fonts) => {
                    await document.fonts.ready;
                    for (const font of fonts) {
                        if (!(await document.fonts.load(font)).length) throw new Error("Missing font: " + font);
                    }
                }, profile.fonts);
                await expect(page).toHaveScreenshot(`${width}-${variant}.png`, { fullPage: true });
                await expect(page.locator("[data-bbr-theme]")).toHaveCount(0);
                expect(errors).toEqual([]);
            } finally {
                if (errors.length)
                    await info
                        .attach("page-errors", { body: errors.join("\n"), contentType: "text/plain" })
                        .catch((error) => console.error("Could not attach page errors", error, errors));
            }
        });
    }
}
