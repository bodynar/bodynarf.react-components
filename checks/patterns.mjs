export async function patternActions(page, id) {
    const text = (label) => page.getByText(label, { exact: true }).first();
    const click = (label) => text(label).click();
    const wait = (label) => text(label).waitFor();
    const name = page.getByRole("textbox", { name: "Name" });
    switch (id) {
        case "directory":
            await click("2");
            await wait("Eve");
            await page.locator("input").first().fill("Ada");
            await wait("Ada");
            break;
        case "edit":
            await click("Edit");
            await name.fill("Bob");
            await click("Save");
            await wait("Bob · Design");
            break;
        case "delete":
            await click("Delete Plan");
            await click("Delete");
            await wait("No drafts");
            break;
        case "bulk":
            await page.locator("tbody label").first().click();
            await click("Archive");
            await text("Notes").waitFor({ state: "detached" });
            break;
        case "filters":
            await page.locator('input[type="text"], input[type="search"]').last().fill("Ada");
            await page.locator("output").getByText("Ada", { exact: true }).waitFor();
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
            await page
                .locator("input[type=file]")
                .setInputFiles({ name: "demo.pdf", mimeType: "application/pdf", buffer: Buffer.from("sample") });
            await wait("Upload complete");
            break;
        default:
            throw Error(id);
    }
}
