import { writeFileSync } from "node:fs";
import { test, expect } from "@playwright/test";

const heights = (table) => table.locator("tr").evaluateAll((rows) => rows.map((row) => row.getBoundingClientRect().height));

for (const [variant, minimum] of [
    ["default", 51],
    ["compact", 36]
]) {
    test("table density and hit area, " + variant, async ({ page }, info) => {
        await page.goto("/?bulma=" + info.project.metadata.version + "&case=" + variant);
        const tables = page.getByRole("table");
        await expect(tables).toHaveCount(2);
        await page.evaluate(() => document.fonts.ready);
        const original = await Promise.all((await tables.all()).map(heights));
        const reference = process.env.BBR_REFERENCE === "true";
        expect(original.map((rows) => rows.length)).toEqual([2, 3]);
        for (const table of await tables.all()) {
            expect(await table.evaluate((node) => node.classList.contains("is-narrow"))).toBe(variant === "compact");
        }
        writeFileSync("artifacts/geometry-" + info.project.metadata.version + "-" + variant + ".json", JSON.stringify(original));
        const main = page.getByRole("main");
        await main.evaluate((element) => {
            element.dataset.bbrTheme = "control";
            element.style.setProperty("--bbr-table-heading-min-height", "40px");
            element.style.setProperty("--bbr-table-row-min-height", "51px");
            element.style.setProperty("--bbr-table-row-compact-min-height", "36px");
            element.style.setProperty("--bbr-type-column", "700 14px/20px sans-serif");
            element.style.setProperty("--bbr-type-cell", "400 16px/24px sans-serif");
        });
        for (const [index, table] of (await tables.all()).entries()) {
            if (reference) {
                // In 2.0.0 even a fully supplied theme must leave both tables untouched.
                expect(await heights(table)).toEqual(original[index]);
                continue;
            }
            expect((await heights(table)).slice(0, 2)).toEqual([40, minimum]);
            const button = table.getByRole("button", { name: "Course" });
            await button.scrollIntoViewIfNeeded();
            await button.press("Shift+Tab");
            await page.keyboard.press("Tab");
            await expect(button).toBeFocused();
            await expect(button).toHaveCSS("outline-style", "solid");
            expect(
                await button.evaluate((target) => {
                    const { left, right, top, bottom } = target.closest("th").getBoundingClientRect();
                    return [left + 3, right - 3].every((x) =>
                        [top + 3, bottom - 3].every((y) => target.contains(document.elementFromPoint(x, y)))
                    );
                })
            ).toBe(true);
            const cell = table.locator("tbody tr").first().locator("td").last();
            await cell.evaluate((node) => {
                const sample = document.createElement("span");
                sample.dataset.wrapSample = "";
                sample.textContent = "LongCourseName".repeat(50);
                node.appendChild(sample);
            });
            expect((await heights(table))[1]).toBeGreaterThan(minimum);
            await cell.locator("[data-wrap-sample]").evaluate((sample) => sample.remove());
        }
        await main.evaluate((element) => {
            element.removeAttribute("data-bbr-theme");
            element.removeAttribute("style");
        });
        expect(await Promise.all((await tables.all()).map(heights))).toEqual(original);
    });
}

test("only the accepted page is announced after failure, retry and cancellation", async ({ page }, info) => {
    test.skip(process.env.BBR_REFERENCE === "true", "The live result contract starts in 2.1");
    await page.goto("/?bulma=" + info.project.metadata.version + "&case=tables");
    for (const name of ["Light", "Dark"]) {
        const area = page.getByRole("region", { name });
        const press = async (label) => area.getByRole("button", { name: label, exact: true }).click();
        const live = area.locator('[aria-live="polite"]');
        const messages = [];
        await expect(live).toHaveCount(1);
        await live.evaluate((node) => {
            const observer = new MutationObserver((records) => {
                for (const record of records) {
                    for (const child of record.addedNodes) {
                        if (child.textContent)
                            node.dataset.messages = JSON.stringify([...JSON.parse(node.dataset.messages), child.textContent]);
                    }
                }
            });
            node.dataset.messages = "[]";
            observer.observe(node, { childList: true });
        });
        const accepted = async (text) => {
            messages.push(text);
            await expect(live).toHaveAttribute("data-messages", JSON.stringify(messages));
        };
        await press("Start over");
        await expect(area.getByRole("status", { name: "Loading" })).toBeVisible();
        await expect(area.getByRole("status").filter({ hasText: "Loading courses" })).toHaveCount(1);
        await expect(area.getByRole("button", { name: "Course", exact: true })).toHaveCount(0);
        await expect(area.getByRole("cell")).toHaveText("");
        await press("Fail");
        await expect(area.getByRole("alert")).toHaveText("Could not load courses");
        await expect(area.getByRole("cell")).toHaveText("");
        await press("Retry");
        await expect(area.getByRole("alert")).toHaveCount(0);
        await expect(live).toHaveAttribute("data-messages", "[]");
        await press("Complete");
        await accepted("4 courses, page 1 of 2");
        await expect(area.getByRole("button", { name: "Start over" })).toBeFocused();
        await press("Slow page 2");
        await press("Cancel");
        await press("Show courses");
        await accepted("4 courses, page 1 of 2");
        await press("Deliver late");
        await expect(area.locator('[aria-current="page"]')).toHaveText("1");
        await expect(area.getByText("Design", { exact: true })).toBeVisible();
        await press("Empty source");
        await accepted("Zero courses");
        await expect(area.getByText("No courses yet")).toBeVisible();
        await area.getByRole("searchbox").fill("missing");
        await accepted("Zero courses");
        await expect(area.getByText("No matches")).toBeVisible();
        await press("Show courses");
        await accepted("4 courses, page 1 of 2");
        await area.getByRole("searchbox").fill("Forms");
        await accepted("1 course, page 1 of 1");
        await expect(area.getByRole("navigation")).toHaveCount(0);
        await press("Empty source");
        await accepted("Zero courses");
        await press("Start over");
        await press("Fail");
        await press("Retry");
        await expect(live).toHaveAttribute("data-messages", JSON.stringify(messages));
        await press("Complete");
        await accepted("4 courses, page 1 of 2");
    }
});

const contrast = (area) =>
    area.evaluate((section) => {
        const css = (selector, pseudo) => {
            const node = section.querySelector(selector);
            if (!node) throw new Error("Missing table element: " + selector);
            return getComputedStyle(node, pseudo);
        };
        const context = document.createElement("canvas").getContext("2d");
        const brightness = (...colors) => {
            context.clearRect(0, 0, 1, 1);
            for (const color of colors) {
                if (!CSS.supports("color", color)) throw new Error("Invalid color " + color);
                context.fillStyle = color;
                context.fillRect(0, 0, 1, 1);
            }
            const pixel = context.getImageData(0, 0, 1, 1).data;
            if (pixel[3] !== 255) throw new Error("Expected an opaque surface");
            const [r, g, b] = Array.from(pixel).map((value) => {
                const x = value / 255;
                return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
            });
            return 0.2126 * r + 0.7152 * g + 0.0722 * b;
        };
        const ratio = (foreground, background) => {
            const a = brightness(background, foreground);
            const b = brightness(background);
            return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
        };
        const row = css("tbody tr.is-selected");
        const other = css("tbody tr:nth-child(2)");
        const button = css("th button");
        const heading = css("th[aria-sort]");
        return {
            mark: ratio(css("input:checked + label", "::after").borderRightColor, row.backgroundColor),
            mixed: ratio(css("input:indeterminate + label", "::after").backgroundColor, heading.backgroundColor),
            focus: ratio(button.outlineColor, heading.backgroundColor),
            stripe: ratio(css("tr:nth-child(2) td:nth-child(2)").color, other.backgroundColor),
            text: ratio(css("tr.is-selected td:nth-child(2)").color, row.backgroundColor)
        };
    });

for (const width of [320, 390, 1280]) {
    test("themed table at " + width, async ({ page }, info) => {
        test.skip(process.env.BBR_REFERENCE === "true", "The local theme is new in 2.1");
        await page.setViewportSize({ width, height: 900 });
        const version = info.project.metadata.version;
        await page.goto("/?bulma=" + version + "&case=tables");
        await expect(page.getByRole("table")).toHaveCount(2);
        await page.evaluate(() => document.fonts.ready);
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
        const file = "artifacts/table-" + version + "-" + width;
        await page.screenshot({ path: file + ".png", fullPage: true, animations: "disabled" });
        const report = [];
        for (const name of ["Light", "Dark"]) {
            const area = page.getByRole("region", { name });
            const table = area.getByRole("table");
            const sort = table.getByRole("button", { name: "Course" });
            const selected = table.locator("tbody tr.is-selected");
            const selectPage = table.getByRole("checkbox", { name: "Select page" });
            await expect(selectPage).toHaveJSProperty("indeterminate", true);
            await expect(selectPage).toMatchAriaSnapshot('- checkbox "Select page" [checked=mixed]');
            for (const minimum of [51, 36]) {
                if (minimum === 36) await area.getByRole("button", { name: "Compact" }).click();
                const sizes = await heights(table);
                expect(sizes.slice(0, 2)).toEqual([40, minimum]);
                expect(sizes[2]).toBeGreaterThan(minimum);
                await selectPage.focus();
                await page.keyboard.press("Tab");
                await expect(sort).toBeFocused();
                await expect(sort).toHaveCSS("outline-style", "solid");
                expect(
                    await sort.evaluate((button) => {
                        const box = button.getBoundingClientRect();
                        const container = button.closest(".course-scroll").getBoundingClientRect();
                        return box.left >= container.left + 4 && box.right <= container.right - 4;
                    })
                ).toBe(true);
                await page.mouse.move(0, 0);
                const color = () => selected.evaluate((element) => getComputedStyle(element).backgroundColor);
                const rest = await color();
                const normal = await contrast(area);
                await selected.hover();
                await expect.poll(color).not.toBe(rest);
                await expect(selected.getByRole("checkbox")).toBeChecked();
                const hover = await contrast(area);
                const stripe = table.locator("tbody tr").nth(1);
                const stripeColor = () => stripe.evaluate((element) => getComputedStyle(element).backgroundColor);
                const initial = await stripeColor();
                await stripe.hover();
                await expect.poll(stripeColor).not.toBe(initial);
                const stripedHover = await contrast(area);
                for (const sample of [normal, hover, stripedHover]) {
                    // WCAG AA thresholds for normal text and non-text controls.
                    for (const [role, value] of Object.entries(sample)) {
                        expect(value, role).toBeGreaterThanOrEqual(["text", "stripe"].includes(role) ? 4.5 : 3);
                    }
                }
                report.push({ name, sizes, normal, hover, stripedHover });
            }
            await sort.press("Enter");
            await expect(table.locator("th[aria-sort]")).toHaveAttribute("aria-sort", "ascending");
            await expect(sort.locator(".bbr-table__sort-icon")).toBeVisible();
            const current = area.locator('[aria-current="page"]');
            await current.focus();
            await expect(current).toHaveCSS("outline-style", "solid");
            await page.keyboard.press("Tab");
            const next = area.locator('[data-page="2"]');
            await expect(next).toBeFocused();
            await expect(next).toHaveCSS("outline-style", "solid");
            await page.keyboard.press("Enter");
            await expect(selectPage).not.toBeChecked();
            await selectPage.press("Space");
            await expect(area.getByText("3 selected")).toBeVisible();
            await area.getByRole("button", { name: "Remove theme" }).click();
            await expect(table).toHaveClass(/is-narrow/);
            await expect(table.locator("th[aria-sort]")).toHaveAttribute("aria-sort", "ascending");
            await expect(area.locator('[aria-current="page"]')).toHaveText("2");
            await expect(selectPage).toBeChecked();
            await area.locator('[data-page="1"]').click();
            await expect(selectPage).toHaveJSProperty("indeterminate", true);
            await expect(selected).toContainText("Design");
            await area.getByRole("button", { name: "Restore theme" }).click();
            await area.getByRole("button", { name: "Empty source" }).click();
            const empty = area.getByText("No courses yet");
            await expect(empty).toBeVisible();
            const muted = await area.evaluate((node) => {
                const probe = document.createElement("span");
                probe.style.color = "var(--bbr-text-muted)";
                node.appendChild(probe);
                const color = getComputedStyle(probe).color;
                probe.remove();
                return color;
            });
            await expect(empty).toHaveCSS("color", muted);
            await expect(area.getByRole("button", { name: "Course", exact: true })).toHaveCount(0);
        }
        writeFileSync(file + ".json", JSON.stringify(report, null, 2));
    });
}
