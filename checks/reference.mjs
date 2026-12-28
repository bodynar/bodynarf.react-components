import assert from "node:assert/strict";
import { check } from "./browser.mjs";

await check(async (page, base) => {
    const view = page.getByRole("tablist", { name: "Component reference" });
    const tab = (name) => view.getByRole("tab", { name, exact: true });
    const search = page.getByRole("searchbox", { name: "Search properties" });
    const preview = page.getByRole("region", { name: "Preview" });
    const go = (path) => page.goto(base + "#/" + path);
    await go("components/modalWrapper?tab=api");
    await page.getByRole("heading", { name: "ModalWrapper.Header", exact: true }).waitFor();
    await page.getByLabel("Required", { exact: true }).check();
    await page.getByText("onCloseClick", { exact: true }).first().waitFor();
    await go("components/accordion?tab=api");
    await page.getByLabel("Deprecated", { exact: true }).check();

    await page.getByText("caption", { exact: true }).first().waitFor();
    await go("components/button?tab=unknown");
    await page.locator("#minimal-use").waitFor();
    await tab("Documentation").press("ArrowRight");
    await search.fill("rounded");
    await page.locator("tbody tr").getByText("rounded", { exact: true }).waitFor();
    assert.equal(await page.locator("tbody tr").count(), 1);
    await search.fill("onClick");
    await page.locator("td code").filter({ hasText: "MouseEvent" }).first().waitFor();
    await tab("API").press("End");
    await preview.waitFor();
    await page.goBack();
    await search.waitFor();
    await page.goForward();
    await preview.waitFor();
    await page.reload();
    await preview.waitFor();
    const caption = page.getByRole("textbox", { name: /caption/i }).first();
    await caption.fill("Send");
    await preview.getByRole("button", { name: "Send" }).waitFor();
    await page.getByRole("button", { name: "Reset", exact: true }).click();
    await preview.getByRole("button", { name: "Save" }).waitFor();
    await caption.fill("Discard");
    await go("controls/text");
    await page.getByRole("heading", { level: 1, name: "Text", exact: true }).waitFor();
    await go("components/button?tab=sandbox");
    await preview.getByRole("button", { name: "Save" }).waitFor();
    for (const width of [320, 390, 768, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        for (const name of ["API", "Sandbox"]) {
            await tab(name).click();
            await (name === "API" ? search : preview).waitFor();
            await page.screenshot({ path: "test-results/" + name + width + ".png" });
            assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), name + width);
        }
    }
});
