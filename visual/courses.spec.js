import { test, expect } from "@playwright/test";

const open = async (page, info, width = 1280) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/?bulma=" + info.project.metadata.version + "&case=courses");
    await expect(page.getByRole("heading", { name: "Course registry" })).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
};
const button = (page, name) => page.getByRole("button", { name, exact: true });
const choose = async (page, current, next) => {
    await page.locator(".bbr-dropdown__label").filter({ hasText: current }).click();
    await page.getByRole("option", { name: next, exact: true }).click();
};
const metrics = (page) => page.locator(".registry-metrics .bbr-stat__value");
const rowButtons = (page) => page.locator("[data-course]");
const go = (page, number) => page.locator('[data-page="' + number + '"]').click();

const ready = (page) => expect(page.locator(".registry-scroll")).toHaveAttribute("aria-busy", "false");

for (const source of ["Local", "Delayed"])
    test(source + " course selection, scope, filtering and return focus", async ({ page }, info) => {
        test.skip(process.env.BBR_REFERENCE === "true", "The registry requires 2.1");
        await open(page, info);
        await button(page, source).click();
        await ready(page);
        await expect(page.getByRole("searchbox")).toHaveCount(1);
        await expect(page.getByRole("searchbox")).toHaveAccessibleName("Course or instructor");
        await expect(metrics(page)).toHaveText(["16", "9", "5", "2"]);
        const header = page.getByRole("checkbox", { name: "Select page" });
        await header.press("Space");
        await expect(page.getByText("8 selected", { exact: true })).toBeVisible();
        await go(page, 2);
        await ready(page);
        await expect(page.locator('[data-page="2"]')).toBeFocused();
        await expect(header).not.toBeChecked();
        await page.getByRole("checkbox", { name: "Select course" }).first().press("Space");
        await expect(page.getByText("9 selected", { exact: true })).toBeVisible();
        await expect(header).toHaveJSProperty("indeterminate", true);
        await expect(page.getByRole("article")).toHaveCount(0);
        await header.press("Space");
        await expect(page.getByText("16 selected", { exact: true })).toBeVisible();
        await header.press("Space");
        await expect(page.getByText("8 selected", { exact: true })).toBeVisible();
        const card = button(page, "Content strategy");
        await card.press("Enter");
        await expect(page.getByRole("heading", { name: "Content strategy" })).toBeFocused();
        await button(page, "Back to courses").click();
        await expect(card).toBeFocused();
        await expect(page.locator('[aria-current="page"]')).toHaveText("2");
        await expect(page.getByText("8 selected", { exact: true })).toBeVisible();
        await button(page, "Course").press("Enter");
        await expect(page.locator("th[aria-sort]")).toHaveAttribute("aria-sort", "ascending");
        await expect(button(page, "Course")).toBeFocused();
        await go(page, 2);
        await ready(page);
        await choose(page, "All statuses", "Draft");
        await expect(rowButtons(page)).toHaveCount(5);
        await expect(page.getByText("8 selected", { exact: true })).toHaveCount(0);
        await expect(metrics(page)).toHaveText(["16", "9", "5", "2"]);
        await header.press("Space");
        await button(page, "Filtered").click();
        await expect(metrics(page)).toHaveText(["5", "0", "5", "0"]);
        await expect(page.getByText("5 selected", { exact: true })).toBeVisible();
        await button(page, "Compact").click();
        await expect(page.getByRole("table")).toHaveClass(/is-narrow/);
        await choose(page, "All formats", "Workshop");
        await expect(rowButtons(page)).toHaveCount(2);
        await expect(page.locator("th[aria-sort]")).toHaveAttribute("aria-sort", "ascending");
        await expect(page.getByText("5 selected", { exact: true })).toHaveCount(0);
        await page.getByRole("searchbox").fill("Typography");
        await expect(rowButtons(page)).toHaveCount(1);
        await rowButtons(page).first().click();
        await button(page, "Back to courses").click();
        await expect(button(page, "Typography in context")).toBeFocused();
        await expect(page.getByRole("searchbox")).toHaveValue("Typography");
        await rowButtons(page).first().click();
        await button(page, "Return without this course").click();
        await expect(page.getByRole("heading", { name: "Course registry" })).toBeFocused();
        await expect(page.getByRole("table").getByText("No matching courses")).toBeVisible();
        await button(page, "Restore catalog").press("Enter");
        await ready(page);
        await expect(page.getByRole("heading", { name: "1 course", exact: true })).toBeFocused();
        await button(page, "Reset filters").click();
        await expect(rowButtons(page)).toHaveCount(8);
        await page.getByLabel("Per page").selectOption("16");
        await expect(rowButtons(page)).toHaveCount(16);
        await page.getByLabel("Per page").selectOption("32");
        await ready(page);
        await expect(rowButtons(page)).toHaveCount(16);
        await header.press("Space");
        await button(page, "Clear selection").press("Enter");
        await expect(page.getByRole("heading", { name: "16 courses" })).toBeFocused();
        await expect(header).not.toBeChecked();
    });

test("only accepted responses update rows, selection, summary and announcements", async ({ page }, info) => {
    test.skip(process.env.BBR_REFERENCE === "true", "The registry requires 2.1");
    await open(page, info);
    const press = (name) => button(page, name).click();
    const region = page.locator('.registry-scroll [aria-live="polite"]');
    await expect(region).toHaveCount(1);
    await region.evaluate((node) => {
        const messages = [];
        new MutationObserver((records) => {
            for (const record of records)
                for (const child of record.addedNodes) {
                    if (child.textContent) messages.push(child.textContent);
                }
            node.dataset.messages = JSON.stringify(messages);
        }).observe(node, { childList: true });
    });
    const messages = [];
    async function check(message) {
        if (message) messages.push(message);
        await ready(page);
        await expect(region).toHaveAttribute("data-messages", JSON.stringify(messages));
    }
    const all = "16 courses, page 1 of 2";
    const drafts = "5 courses, page 1 of 1";
    const none = "No matching courses";
    await press("Delayed");
    await check(all);
    await page.getByText("Simulate responses").click();
    await button(page, "Hold response").press("Enter");
    await expect(button(page, "Deliver held")).toBeFocused();
    await expect(page.getByText("Loading courses")).toBeVisible();
    await choose(page, "All statuses", "Draft");
    await check(drafts);
    await page.getByRole("checkbox", { name: "Select course" }).first().press("Space");
    await button(page, "Deliver held").press("Enter");
    await expect(button(page, "Hold response")).toBeFocused();
    await check();
    await expect(page.getByText("1 selected", { exact: true })).toBeVisible();
    await expect(rowButtons(page)).toHaveCount(5);
    await press("Hold response");
    await press("Filtered");
    await check(drafts);
    await button(page, "Reject held").press("Enter");
    await expect(button(page, "Hold response")).toBeFocused();
    await check();
    await expect(page.getByRole("alert")).toBeEmpty();
    await expect(metrics(page)).toHaveText(["5", "0", "5", "0"]);
    await press("Hold response");
    await press("Cancel");
    await expect(page.getByRole("heading", { name: "5 courses" })).toBeFocused();
    await press("Deliver held");
    await check();
    for (const [action, message] of [
        ["Fail request", "Could not load courses"],
        ["Invalid ID", "Missing or duplicate course ID"]
    ]) {
        await button(page, action).press("Enter");
        await expect(page.getByRole("alert")).toHaveText(message);
        await expect(page.getByRole("searchbox")).toBeEnabled();
        if (action === "Invalid ID") await expect(button(page, "Retry")).toBeFocused();
        else await expect(button(page, action)).toBeFocused();
        await check();
        await press("Retry");
        const search = page.getByRole("searchbox");
        if (action === "Invalid ID") await search.focus();
        await check(drafts);
        await expect(page.getByRole("alert")).toBeEmpty();
        if (action === "Invalid ID") await expect(search).toBeFocused();
        else await expect(page.getByRole("heading", { name: "5 courses" })).toBeFocused();
        await expect(page.getByText("1 selected", { exact: true })).toBeVisible();
        await expect(rowButtons(page)).toHaveCount(5);
    }
    await press("Omit summary");
    await check(drafts);
    await expect(page.getByText("Summary unavailable")).toBeVisible();
    await expect(metrics(page)).toHaveCount(0);
    await page.getByRole("searchbox").fill("missing");
    await check(none);
    await expect(page.getByRole("table").getByText("No matching courses")).toBeVisible();
    await press("Empty source");
    await check("No courses in the catalog");
    await expect(page.getByRole("table").getByText("No courses in the catalog")).toBeVisible();
    await press("Restore source");
    await check(none);
    await press("Reset filters");
    await check(all);

    await expect(metrics(page)).toHaveText(["16", "9", "5", "2"]);
    await expect(region).toHaveCount(1);
});

for (const source of ["Local", "Delayed"]) {
    for (const width of [320, 390, 680, 681, 1280]) {
        test(source + " registry theme and density at " + width, async ({ page }, info) => {
            test.skip(process.env.BBR_REFERENCE === "true", "The registry requires 2.1");
            await open(page, info, width);
            const area = page.getByRole("region", { name: "Course registry" });
            const search = page.getByRole("searchbox");
            const course = button(page, "Design foundations");
            const compact = button(page, "Compact");
            const path = "artifacts/registry-" + info.project.metadata.version + "-" + source + "-" + width;
            await button(page, source).click();
            await ready(page);
            await search.fill("design");
            await ready(page);
            await expect(rowButtons(page)).toHaveCount(3);
            await page.getByRole("checkbox", { name: "Select course" }).first().press("Space");
            const before = await search.evaluate((node) => getComputedStyle(node).backgroundColor);
            for (const theme of ["Light", "Dark", "Original"]) {
                const toggle = button(page, theme);
                await toggle.press("Enter");
                await expect(toggle).toBeFocused();
                if (theme === "Original") {
                    await expect(area).not.toHaveAttribute("data-bbr-theme");
                    await expect(search).toHaveCSS("background-color", before);
                } else {
                    await expect(area).toHaveAttribute("data-bbr-theme", theme.toLowerCase());
                    await expect(area).toHaveCSS("background-color", theme === "Light" ? "rgb(255, 255, 255)" : "rgb(21, 28, 40)");
                    await expect(metrics(page).first()).toHaveCSS("font-size", width <= 680 ? "24px" : "32px");
                }
                for (const narrow of [false, true]) {
                    if (narrow) await compact.click();
                    if (narrow) await expect(page.getByRole("table")).toHaveClass(/is-narrow/);
                    else await expect(page.getByRole("table")).not.toHaveClass(/is-narrow/);
                    await expect(search).toHaveCount(1);
                    await expect(search).toHaveValue("design");
                    await expect(page.getByText("1 selected", { exact: true })).toBeVisible();
                    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
                    await course.focus();
                    await expect(course).toBeFocused();
                    await expect(course).toBeInViewport();
                    if (source === "Local" && !narrow && theme !== "Original") {
                        await page.screenshot({ path: path + "-" + theme + ".png", fullPage: true, animations: "disabled" });
                    }
                }
                await compact.click();
            }
            await course.press("Enter");
            await expect(page.getByRole("heading", { name: "Design foundations" })).toBeFocused();
            await button(page, "Back to courses").click();
            await expect(course).toBeFocused();
        });
    }
}
