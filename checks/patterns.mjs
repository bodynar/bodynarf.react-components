export async function patternActions(page, id) {
    const text = (label) => page.getByText(label, { exact: true }).first();
    const click = (label) => text(label).click();
    const wait = (label) => text(label).waitFor();
    const name = page.getByRole("textbox", { name: "Name" });
    switch (id) {
        case "directory":
            await click("2");
            await wait("Eve");
            await page.getByPlaceholder("Find people").fill("Ada");
            await wait("Ada");
            await text("Eve").waitFor({ state: "detached" });
            await text("Bob").waitFor({ state: "detached" });
            break;
        case "edit":
            await click("Edit");
            await name.fill("   ");
            await page.getByRole("button", { name: "Save", disabled: true }).waitFor();
            await name.fill(" Bob ");
            await click("Save");
            await wait("Bob · Design");
            break;
        case "delete":
            await click("Delete Plan");
            await click("Delete");
            await page.getByRole("status").and(page.locator(":focus")).filter({ hasText: "No drafts" }).waitFor();
            break;
        case "bulk":
            await page.getByRole("row").filter({ hasText: "Notes" }).locator("label").click();
            await click("Archive");
            await text("Notes").waitFor({ state: "detached" });
            break;
        case "filters":
            await page.locator(".bbr-multiselect").first().click();
            await page.getByRole("option", { name: /Sales/ }).press("Space");
            await page.locator("output").filter({ hasText: /^Ada$/ }).waitFor();
            await page.getByRole("option", { name: /Sales/ }).press("Escape");
            await page.locator(".bbr-search input").fill(" Bob ");
            await page
                .locator("output")
                .filter({ hasText: /No matches/ })
                .waitFor();
            break;
        case "create":
            await click("New record");
            await name.fill("Demo");
            await click("Create");
            await wait("Demo");
            break;
        case "tree":
            await click("Draft");
            await text("Draft").click({ button: "right" });
            await click("Inspect selection");
            await wait("draft");
            break;
        case "upload":
            await page.locator("input[type=file]").setInputFiles({
                name: "demo.pdf",
                mimeType: "application/pdf",
                buffer: Buffer.from("%PDF-1.4\n%%EOF")
            });
            await wait("Upload complete");
            break;
        default:
            throw Error("Missing browser actions for pattern " + id);
    }
}
