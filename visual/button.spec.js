import { test, expect } from "@playwright/test";
import { writeFileSync } from "node:fs";

const state = (element) =>
    element.evaluate((node) => {
        const css = getComputedStyle(node);
        return Object.fromEntries(
            [
                "backgroundColor",
                "color",
                "borderColor",
                "borderRadius",
                "boxShadow",
                "outline",
                "outlineOffset",
                "font",
                "padding",
                "width",
                "height",
                "minHeight",
                "opacity",
                "transitionDuration"
            ].map((key) => [key, css[key]])
        );
    });

const settle = (element) =>
    element.evaluate(async (node) => {
        const transitions = node.getAnimations().filter((animation) => animation instanceof CSSTransition);
        await Promise.allSettled(transitions.map((animation) => animation.finished));
    });

const contrast = (element) =>
    element.evaluate((node) => {
        const ctx = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
        const surface = getComputedStyle(node.closest("section"));
        const luminance = (...layers) => {
            ctx.clearRect(0, 0, 1, 1);
            for (const value of [surface.backgroundColor, ...layers]) {
                ctx.fillStyle = value;
                ctx.fillRect(0, 0, 1, 1);
            }
            const [r, g, b] = Array.from(ctx.getImageData(0, 0, 1, 1).data)
                .slice(0, 3)
                .map((channel) => {
                    const x = channel / 255;
                    return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
                });
            return 0.2126 * r + 0.7152 * g + 0.0722 * b;
        };
        const ratio = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
        const css = getComputedStyle(node);
        return {
            text: ratio(luminance(css.backgroundColor, css.color), luminance(css.backgroundColor)),
            focus: ratio(luminance(css.outlineColor), luminance())
        };
    });

const button = (area, name) => area.getByRole("button", { name, exact: true });

test("local Button roles", async ({ page }, info) => {
    const version = info.project.metadata.version;
    await page.goto("/?bulma=" + version + "&case=themes");
    const original = page.getByRole("region", { name: "Original" });
    const light = page.getByRole("region", { name: "Light" });
    const dark = page.getByRole("region", { name: "Dark" });
    const plain = button(original, "Create");
    await expect(plain).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: "artifacts/button-" + version + ".png", fullPage: true });
    const neighbors = [plain, page.locator("body"), page.locator("dialog"), page.locator("#outside")];
    const sample = () => Promise.all(neighbors.map(state));
    const before = await sample();
    const log = { before };
    const toggle = button(light, "Create");
    await page.keyboard.press("Tab");
    await plain.focus();
    await settle(plain);
    log.plainFocus = await state(plain);
    await plain.blur();
    await settle(plain);
    const baseline = process.env.BBR_REFERENCE === "true";
    if (!baseline) {
        expect((await state(toggle)).backgroundColor).not.toEqual((await state(button(dark, "Create"))).backgroundColor);
    }
    for (const area of [light, dark]) {
        const theme = await area.getAttribute("data-bbr-theme");
        const create = button(area, "Create");
        const reset = button(area, "Reset");
        for (const label of ["Small", "Medium", "Large", "Static", "Outlined"]) {
            const reference = await state(button(original, label));
            const themed = await state(button(area, label));
            for (const key of ["width", "height", "padding", "font"]) expect(themed[key], label + " " + key).toEqual(reference[key]);
            if (label === "Static" || label === "Outlined") expect(themed).toEqual(reference);
        }
        await expect(button(area, "Bookmark")).toBeVisible();
        await expect(button(area, "Unavailable")).toBeDisabled();
        await expect(button(area, "Static")).toBeDisabled();
        await area.getByRole("checkbox").focus();
        await page.keyboard.press("Tab");
        await expect(create).toBeFocused();
        await settle(create);
        log[theme] = { focus: await state(create), contrast: await contrast(create) };
        if (baseline) continue;
        expect(log[theme].focus.outline).toContain("solid");
        expect(log[theme].contrast.focus).toBeGreaterThanOrEqual(3);
        for (const control of [create, reset]) {
            const samples = [];
            for (const phase of ["rest", "hover", "active", "release", "leave"]) {
                if (phase === "hover") await control.hover();
                if (phase === "active") await page.mouse.down();
                if (phase === "release") {
                    await page.mouse.move(1, 1);
                    await page.mouse.up();
                    await control.hover();
                }
                if (phase === "leave") await page.mouse.move(1, 1);
                const css = await state(control);
                const { text } = await contrast(control);
                expect(text).toBeGreaterThanOrEqual(4.5);
                expect(css.transitionDuration).toBe("0s");
                samples.push({ phase, background: css.backgroundColor, text: css.color, contrast: text });
            }
            expect(samples[0].background).not.toEqual(samples[1].background);
            if (control === create) expect(samples[2].background).not.toEqual(samples[1].background);
            log[theme][await control.innerText()] = samples;
        }
        const bookmark = button(area, "Bookmark");
        for (const control of [reset, bookmark, button(area, "Unavailable")]) await expect(control).toHaveAttribute("type", "button");
        await bookmark.click();
        await button(area, "Unavailable").evaluate((el) => el.click());
        await expect(area.locator("output")).toHaveText("Submissions: 0");
        await create.click();
        await create.evaluate((el) => el.click());
        await expect(create).toBeDisabled();
        await expect(create).toHaveAttribute("aria-busy", "true");
        const loader = await create.evaluate((el) => {
            const css = getComputedStyle(el, "::after");
            return { shadow: css.boxShadow, clip: css.clipPath, width: css.borderBottomWidth };
        });
        expect(loader.shadow).toContain(log[theme].focus.color);
        expect(loader.width).toBe("0px");
        expect(loader.clip).not.toBe("none");
        await page.keyboard.press("Enter");
        await expect(area.locator("output")).toHaveText("Submissions: 1");
        await reset.click();
        await expect(area.locator("output")).toHaveText("Submissions: 1");
        await expect(create).toBeEnabled();
    }
    if (!baseline) {
        await page.emulateMedia({ reducedMotion: "reduce" });
        await toggle.hover();
        expect((await state(toggle)).transitionDuration).toBe("0s");
        await page.mouse.move(1, 1);
        await light.getByRole("checkbox").focus();
        await page.keyboard.press("Tab");
        const node = await toggle.elementHandle();
        const darkBefore = await state(button(dark, "Create"));
        await light.getByRole("checkbox").evaluate((input) => input.click());
        await expect(toggle).toBeFocused();
        expect(await node.evaluate((el) => el === document.activeElement)).toBe(true);
        await expect.poll(() => state(toggle)).toEqual(log.plainFocus);
        expect(await state(button(dark, "Create"))).toEqual(darkBefore);
        await toggle.blur();
        await expect.poll(sample).toEqual(before);
        await light.evaluate((el) => {
            el.setAttribute("data-bbr-theme", "custom");
            el.style.setProperty("--bbr-button-radius", "17px");
        });
        await expect.poll(() => state(toggle)).toEqual({ ...before[0], borderRadius: "17px" });
        const pressed = async (control) => {
            await control.hover();
            try {
                await page.mouse.down();
                await settle(control);
                return await state(control);
            } finally {
                await page.mouse.move(1, 1);
                await page.mouse.up();
            }
        };
        const originalPress = await pressed(plain);
        await light.evaluate((el) => el.style.setProperty("--bbr-button-primary-text", "var(--bbr-black)"));
        expect((await state(toggle)).color).not.toEqual(before[0].color);
        expect((await pressed(toggle)).color).toEqual(originalPress.color);
        await light.evaluate((el) => {
            el.style.removeProperty("--bbr-button-primary-text");
            el.style.setProperty("--bbr-button-primary-active-bg", "var(--bbr-black)");
        });
        expect((await state(toggle)).transitionDuration).toBe("0s");
        const activeOnly = await pressed(toggle);
        expect(activeOnly.backgroundColor).not.toEqual(originalPress.backgroundColor);
        expect(activeOnly.color).toEqual(originalPress.color);
        expect(activeOnly.transitionDuration).toBe("0s");
        await light.evaluate((el) => el.style.removeProperty("--bbr-button-primary-active-bg"));
        await page.addStyleTag({ content: ".legacy.button.is-primary { background-color: var(--bbr-grey); color: var(--bbr-white); }" });
        for (const control of [plain, toggle]) await control.evaluate((el) => el.classList.add("legacy"));
        await Promise.all([settle(plain), settle(toggle)]);
        expect((await state(plain)).backgroundColor).not.toEqual(before[0].backgroundColor);
        await expect.poll(async () => (await state(toggle)).backgroundColor).toEqual((await state(plain)).backgroundColor);
        expect((await state(toggle)).color).toEqual((await state(plain)).color);
        await toggle.click();
        await expect(light.locator("output")).toHaveText("Submissions: 2");
    }
    writeFileSync("artifacts/button-" + version + ".json", JSON.stringify(log, null, 2));
});
