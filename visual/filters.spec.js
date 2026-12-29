import { test, expect } from "@playwright/test";
import { writeFileSync } from "node:fs";

const appearance = (area) =>
    area.evaluate((node) => {
        const css = (selector, pseudo) => {
            const element = node.querySelector(selector);
            if (!element) throw new Error("Missing filter control: " + selector);
            return getComputedStyle(element, pseudo);
        };
        const input = css("input[type=search]");
        const trigger = css(".bbr-dropdown__label");
        const box = css("input[type=checkbox] + label", "::before");
        const mark = css("input[type=checkbox]:checked + label", "::after");
        const mixed = css("input[type=checkbox]:indeterminate + label", "::after");
        return {
            text: input.color,
            fill: input.backgroundColor,
            border: input.borderColor,
            radius: input.borderRadius,
            height: input.height,
            placeholder: css("input[type=search]", "::placeholder").color,
            trigger: trigger.backgroundColor,
            outline: trigger.borderColor,
            box: box.borderColor,
            mark: mark.borderRightColor,
            mixed: mixed.backgroundColor
        };
    });

const contrasts = (area) =>
    area.evaluate((node) => {
        const css = (selector, pseudo) => {
            const element = node.querySelector(selector);
            if (!element) throw new Error("Missing filter control: " + selector);
            return getComputedStyle(element, pseudo);
        };
        const ctx = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
        const layers = [];
        for (let parent = node; parent; parent = parent.parentElement) {
            const style = getComputedStyle(parent);
            if (style.opacity !== "1" || style.backgroundImage !== "none")
                throw new Error("Expected flat filter layers: " + parent.className);
            layers.unshift(style.backgroundColor);
        }
        const luminance = (...colors) => {
            ctx.clearRect(0, 0, 1, 1);
            for (const color of [...layers, ...colors]) {
                ctx.fillStyle = color;
                ctx.fillRect(0, 0, 1, 1);
            }
            const pixel = ctx.getImageData(0, 0, 1, 1).data;
            if (pixel[3] !== 255) throw new Error("Expected an opaque filter surface");
            const [r, g, b] = Array.from(pixel)
                .slice(0, 3)
                .map((channel) => {
                    const x = channel / 255;
                    return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
                });
            return 0.2126 * r + 0.7152 * g + 0.0722 * b;
        };
        const ratio = (color, bg = "transparent") => {
            const x = luminance(bg, color),
                y = luminance(bg);
            return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
        };
        const field = css("input[type=search]");
        const box = css("input[type=checkbox] + label", "::before");
        const mark = css("input[type=checkbox]:checked + label", "::after");
        const mixed = css("input[type=checkbox]:indeterminate + label", "::after");
        return {
            text: ratio(field.color, field.backgroundColor),
            placeholder: ratio(css("input[type=search]", "::placeholder").color, field.backgroundColor),
            border: ratio(field.borderColor),
            dropdown: ratio(css(".bbr-dropdown__label").borderColor),
            box: ratio(box.borderColor),
            mark: ratio(mark.borderRightColor, box.backgroundColor),
            mixed: ratio(mixed.backgroundColor, box.backgroundColor)
        };
    });

async function placement(page, area, compact, up, reference) {
    const wrapper = area.locator(compact ? ".bbr-dropdown--compact" : ".bbr-dropdown:not(.bbr-dropdown--compact)").first();
    const trigger = wrapper.locator("button.bbr-dropdown__label");
    const list = wrapper.getByRole("listbox");
    await trigger.evaluate((button, above) => button.scrollIntoView({ block: above ? "end" : "start" }), up);
    await trigger.click();
    await expect(list).toBeVisible();
    await expect.poll(() => wrapper.evaluate((node) => node.classList.contains("is-up"))).toBe(up);
    const option = list.getByRole("option").last();
    const shape = await option.evaluate((node) => {
        const area = node.closest(".filter-sample");
        const menu = node.closest(".dropdown-menu");
        const content = node.closest(".dropdown-content");
        if (!menu || !area || !content) throw new Error("Missing dropdown menu, content or example region");
        const rect = menu.getBoundingClientRect();
        const text = document.createRange();
        text.selectNodeContents(node);
        return {
            left: rect.left,
            right: rect.right,
            lines: new Set(Array.from(text.getClientRects(), (line) => line.top)).size,
            scrollWidth: document.documentElement.scrollWidth,
            menu: getComputedStyle(content).backgroundColor,
            surface: getComputedStyle(area).backgroundColor
        };
    });
    expect(shape.left).toBeGreaterThanOrEqual(-0.5);
    expect(shape.right).toBeLessThanOrEqual(320.5);
    expect(shape.lines).toBeGreaterThan(1);
    expect(shape.scrollWidth).toBe(320);
    if (!reference) expect(shape.menu).toBe(shape.surface);
    if (!reference) {
        await option.hover();
        await page.mouse.down();
        try {
            await expect(option).toHaveCSS("color", await area.evaluate((node) => getComputedStyle(node).color));
        } finally {
            await page.mouse.up();
        }
    } else await option.click();
    await expect(list).toBeHidden();
    await expect(trigger).toBeFocused();
    await expect(trigger).toContainText("IntroductionToBuilding");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
}

test("filters at opposite edges", async ({ page }, info) => {
    const version = info.project.metadata.version;
    const reference = process.env.BBR_REFERENCE === "true";
    const file = "artifacts/filters-" + version;
    await page.setViewportSize({ width: 320, height: 480 });
    await page.goto("/?bulma=" + version + "&case=filters");
    const areas = ["Original", "Light", "Dark"].map((name) => page.getByRole("region", { name }));
    await expect(areas[2].getByRole("searchbox")).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: file + "-320.png", fullPage: true, animations: "disabled" });
    const before = await Promise.all(areas.map(appearance));
    const report = { before };
    for (const area of areas.slice(1)) {
        const theme = await area.getAttribute("data-bbr-theme");
        for (const compact of [false, true]) await placement(page, area, compact, theme === "dark", reference);
    }
    writeFileSync(file + ".json", JSON.stringify(report, null, 2));
});

// Read the final color, not the first frame of a CSS transition.
const color = (control) =>
    control.evaluate(async (node) => {
        const transitions = node.getAnimations().filter((animation) => animation instanceof CSSTransition);
        await Promise.allSettled(transitions.map((animation) => animation.finished));
        return getComputedStyle(node).color;
    });

for (const bulmaLast of [false, true]) {
    const order = bulmaLast ? "Bulma last" : "Bulma first";
    test("Dropdown keeps a text-only theme during hover and press, " + order, async ({ page }, info) => {
        test.skip(process.env.BBR_REFERENCE === "true", "Local themes require 2.1");
        await page.emulateMedia({ colorScheme: "dark" });
        await page.goto("/?case=dropdown&bulma=" + info.project.metadata.version + "&bulmaLast=" + Number(bulmaLast));
        const trigger = page.getByRole("button", { name: "Status", exact: true });
        const disabled = page.getByRole("button", { name: "Locked", exact: true });
        await expect(disabled).toBeDisabled();
        const disabledColor = await color(disabled);
        await trigger.click();
        const option = page.getByRole("option", { name: "Published", exact: true });
        await expect(option).toBeVisible();

        // A distinct test color must not match the fallback in either state.
        const text = "rgb(131, 77, 183)";
        await trigger.hover();
        expect(await color(option)).not.toBe(text);
        await option.hover();
        expect(await color(option)).not.toBe(text);
        await trigger.hover();
        await page.getByRole("main").evaluate((node, value) => {
            node.dataset.bbrTheme = "partial";
            node.style.setProperty("--bbr-dropdown-text", value);
        }, text);
        expect(await color(option)).toBe(text);
        await option.hover();
        expect.soft(await color(option), "hover").toBe(text);
        await page.mouse.down();
        try {
            expect(await color(option), "press").toBe(text);
        } finally {
            await page.mouse.up();
        }
        await expect(trigger).toContainText("Published");
        await expect(disabled).toBeDisabled();
        expect(await color(disabled)).toBe(disabledColor);
    });
}

test("Search respects reduced motion in a placeholder-only theme", async ({ page }, info) => {
    test.skip(process.env.BBR_REFERENCE === "true", "Local themes require 2.1");
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/?bulma=" + info.project.metadata.version + "&case=filters");
    const area = page.getByRole("region", { name: "Original" });
    const input = area.getByRole("searchbox");
    const durations = () =>
        input.evaluate((node) => [getComputedStyle(node).transitionDuration, getComputedStyle(node, "::placeholder").transitionDuration]);
    const original = await durations();
    await area.evaluate((node) => {
        node.dataset.bbrTheme = "partial";
        node.style.setProperty("--bbr-input-placeholder", "var(--bbr-grey-dark)");
    });
    expect(await durations()).toEqual(["0s", "0s"]);
    // Leave the token in place to verify that removing the theme attribute alone restores the original transitions.
    await area.evaluate((node) => delete node.dataset.bbrTheme);
    expect(await durations()).toEqual(original);
    await area.evaluate((node) => node.style.removeProperty("--bbr-input-placeholder"));
    expect(await durations()).toEqual(original);
});

test("Search keeps the clear button hover color in local themes", async ({ page }, info) => {
    await page.goto("/?bulma=" + info.project.metadata.version + "&case=filters");
    const reference = process.env.BBR_REFERENCE === "true";
    const original = page.getByRole("region", { name: "Original" });
    const originalInput = original.getByRole("searchbox");
    const originalClear = original.getByRole("button", { name: "Clear" });
    await originalInput.fill("Design");
    await originalInput.hover();
    const idle = await color(originalClear);
    await originalClear.hover();
    const hover = await color(originalClear);
    expect(hover).not.toBe(idle);

    for (const name of ["Light", "Dark"]) {
        const area = page.getByRole("region", { name });
        const input = area.getByRole("searchbox");
        const clear = area.getByRole("button", { name: "Clear" });
        await input.fill("Design");
        await input.hover();
        const searchIcon = area.locator(".bbr-search .icon.is-left");
        const restingColor = reference ? idle : await color(input);
        await expect(clear).toHaveCSS("color", restingColor);
        expect(restingColor).not.toBe(hover);
        await clear.hover();
        await expect(clear).toHaveCSS("color", hover);
        if (!reference) await expect(searchIcon).toHaveCSS("color", restingColor);
        await input.hover();
        await expect(clear).toHaveCSS("color", restingColor);
        await page.keyboard.press("Tab");
        await expect(clear).toBeFocused();
        await expect(clear).toHaveCSS("outline-style", "solid");
        if (!reference) await expect(clear).toHaveCSS("color", restingColor);

        await area.getByRole("button", { name: "Remove theme" }).click();
        await input.focus();
        await expect(clear).toHaveCSS("color", idle);
        await clear.hover();
        await expect(clear).toHaveCSS("color", hover);
    }
});

test("filter contrast, focus and restoration", async ({ page }, info) => {
    const version = info.project.metadata.version;
    const reference = process.env.BBR_REFERENCE === "true";
    const file = "artifacts/controls-" + version;
    await page.setViewportSize({ width: 1280, height: 940 });
    await page.goto("/?bulma=" + version + "&case=filters");
    const areas = ["Original", "Light", "Dark"].map((name) => page.getByRole("region", { name }));
    await expect(areas[2].getByRole("searchbox")).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: file + ".png", fullPage: true, animations: "disabled" });
    const before = await Promise.all(areas.map(appearance));
    const ratios = await Promise.all(areas.map(contrasts));
    writeFileSync(file + ".json", JSON.stringify({ before, ratios }, null, 2));
    await page.emulateMedia({ reducedMotion: "reduce" });
    for (const [index, area] of areas.entries()) {
        if (!index) continue;
        const input = area.getByRole("searchbox");
        const trigger = area.locator("button.bbr-dropdown__label").first();
        const topics = area.getByRole("combobox", { name: "Topic" });
        await topics.click();
        await topics.fill("unmatched");
        const empty = area.getByText("No matches", { exact: true });
        await expect(empty).toBeVisible();
        if (!reference) {
            await expect(empty).toHaveCSS("-webkit-text-fill-color", before[index].text);
            await expect(empty).toHaveCSS("background-color", before[index].fill);
        }
        await topics.press("Escape");
        await expect(empty).toBeHidden();
        const box = area.getByRole("checkbox", { name: "Select row" });
        const mixed = area.getByRole("checkbox", { name: "Some selected" });
        const label = area.locator("input[type=checkbox] + label").filter({ hasText: "Select row" });
        if (!reference) {
            for (const [role, value] of Object.entries(ratios[index])) {
                expect(value, role).toBeGreaterThanOrEqual(["text", "placeholder"].includes(role) ? 4.5 : 3);
            }
            await expect(input).toHaveCSS("transition-duration", "0s");
            await area.evaluate((node) => node.style.setProperty("--bbr-input-duration", "initial"));
            await expect(input).toHaveCSS("transition-duration", "0s");
            await area.evaluate((node) => node.style.removeProperty("--bbr-input-duration"));
        }
        await area.getByRole("button", { name: "Remove theme" }).focus();
        await page.keyboard.press("Tab");
        await expect(input).toBeFocused();
        if (!reference) await expect(input).toHaveCSS("outline-style", "solid");
        await input.fill("Design");
        await page.keyboard.press("Tab");
        const clear = area.getByRole("button", { name: "Clear" });
        await expect(clear).toBeFocused();
        await expect(clear).toHaveCSS("outline-style", "solid");
        await page.keyboard.press("Enter");
        await expect(input).toBeFocused();
        await expect(input).toHaveValue("");
        await input.fill("Keep");
        await trigger.focus();
        if (!reference) await expect(trigger).toHaveCSS("outline-style", "solid");
        await page.keyboard.press("ArrowDown");
        await page.keyboard.press("Enter");
        await expect(trigger).toContainText("Published");
        if (!reference) {
            await label.hover();
            // The border follows the mark role on hover, including over the caption.
            await expect.poll(() => label.evaluate((node) => getComputedStyle(node, "::before").borderTopColor)).toBe(before[index].mark);
            await trigger.hover();
            await expect.poll(() => label.evaluate((node) => getComputedStyle(node, "::before").borderTopColor)).toBe(before[index].box);
        }
        await box.focus();
        await expect(label).toHaveCSS("outline-style", "solid");
        await page.keyboard.press("Space");
        await expect(box).toBeChecked();
        if (!reference) {
            await expect.poll(() => label.evaluate((node) => getComputedStyle(node, "::before").borderTopColor)).toBe(before[index].mark);
        }
        await mixed.focus();
        await page.keyboard.press("Space");
        await expect(mixed).toHaveJSProperty("indeterminate", true);
        await expect(area.getByRole("checkbox", { disabled: true })).toHaveCount(3);
        await expect(area.getByRole("checkbox", { name: "Partly selected" })).toHaveJSProperty("indeterminate", true);
        const toggle = area.getByRole("button", { name: "Remove theme" });
        await toggle.click();
        await expect(input).toHaveValue("Keep");
        await expect(box).toBeChecked();
        await expect(trigger).toContainText("Published");
        await expect(mixed).toHaveJSProperty("indeterminate", true);
        await box.focus();
        await page.keyboard.press("Space");
        await expect(box).not.toBeChecked();
        await expect.poll(() => appearance(area)).toEqual(before[0]);
        await area.getByRole("button", { name: "Restore theme" }).click();
        await expect.poll(() => appearance(area)).toEqual(before[index]);
        expect(await appearance(areas[0])).toEqual(before[0]);
    }
    await page.setViewportSize({ width: 320, height: 680 });
    await page.addStyleTag({ content: "html {font-size:200%}" });
    await page.emulateMedia({ forcedColors: "active" });
    for (const area of areas.slice(1)) {
        const labels = area.locator("input[type=checkbox] + label");
        await area.evaluate(async (element) => {
            const transitions = element.getAnimations({ subtree: true }).filter((animation) => animation instanceof CSSTransition);
            await Promise.allSettled(transitions.map((animation) => animation.finished));
        });
        await expect(labels).toHaveCount(6);
        const marks = await labels.evaluateAll((nodes) =>
            nodes.map((node) => {
                const css = getComputedStyle(node, "::after");
                return [css.transform, css.borderRightWidth, css.borderTopWidth];
            })
        );
        for (const offset of [0, 3]) {
            expect(marks[offset][0]).not.toBe(marks[offset + 1][0]);
            expect(parseFloat(marks[offset + 1][1])).toBeGreaterThan(0);
            expect(marks[offset + 2][0]).not.toBe(marks[offset + 1][0]);
            expect(marks[offset + 2][0]).not.toBe(marks[offset][0]);
            if (!reference) expect(parseFloat(marks[offset + 2][2])).toBeGreaterThan(0);
        }
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    await page.screenshot({ path: file + "-forced.png", fullPage: true, animations: "disabled" });
});
