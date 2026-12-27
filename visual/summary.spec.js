import { test, expect } from "@playwright/test";
import { writeFileSync } from "node:fs";

const metrics = (region) =>
    region.evaluate((node) => {
        const sample = (selector) => {
            const element = node.querySelector(selector);
            if (!element) throw new Error("Missing summary element: " + selector);
            const style = getComputedStyle(element);
            const { width, height } = element.getBoundingClientRect();
            return {
                width,
                height,
                font: style.font,
                color: style.color,
                background: style.backgroundColor,
                radius: style.borderRadius,
                position: style.position
            };
        };
        return Object.fromEntries(
            [
                ".bbr-stat",
                ".bbr-stat__value",
                ".bbr-stat__label",
                ".bbr-tag.is-success",
                ".bbr-tag.is-warning",
                ".bbr-tag:not(.is-success, .is-warning)",
                "dt",
                "dd",
                ".bbr-badge__indicator"
            ].map((key) => [key, sample(key)])
        );
    });

async function textContrast(region) {
    return region.evaluate((node) => {
        const ctx = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
        const luminance = () => {
            const pixel = ctx.getImageData(0, 0, 1, 1).data;
            if (pixel[3] !== 255) throw new Error("Expected an opaque summary surface");
            const [r, g, b] = Array.from(pixel)
                .slice(0, 3)
                .map((channel) => {
                    const x = channel / 255;
                    return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
                });
            return 0.2126 * r + 0.7152 * g + 0.0722 * b;
        };
        return [...node.querySelectorAll(".bbr-stat__value,.bbr-stat__label,.bbr-tag,.bbr-badge__indicator,dt,dd")].map((el) => {
            const layers = [];
            if (!el.checkVisibility({ opacityProperty: true, visibilityProperty: true }))
                throw new Error("Hidden summary text: " + el.textContent);
            for (let parent = el; parent; parent = parent.parentElement) {
                const style = getComputedStyle(parent);
                if (style.opacity !== "1" || style.backgroundImage !== "none")
                    throw new Error("Expected flat summary layers: " + parent.className);
                layers.unshift(style.backgroundColor);
            }
            ctx.clearRect(0, 0, 1, 1);
            for (const bg of layers) {
                ctx.fillStyle = bg;
                ctx.fillRect(0, 0, 1, 1);
            }
            const background = luminance();
            ctx.fillStyle = getComputedStyle(el).color;
            ctx.fillRect(0, 0, 1, 1);
            const text = luminance();
            return [el.textContent, (Math.max(background, text) + 0.05) / (Math.min(background, text) + 0.05)];
        });
    });
}

async function readable(page, regions) {
    for (const region of regions) {
        const tree = await region.ariaSnapshot();
        for (const status of ["Published", "Draft", "Archived"]) {
            expect(tree.split(status)).toHaveLength(2);
            await expect(region.getByText(status, { exact: true })).toBeVisible();
        }
        await expect(region.locator(".bbr-tag i[aria-hidden=true]")).toHaveCount(3);
        expect(await region.locator("dt,dd").allTextContents()).toEqual([
            "Collection",
            "IntroductionToAccessibleLearningEnvironments",
            "Instructor",
            "Not assigned",
            "Format",
            "Workshop"
        ]);
        const clipped = await region.locator(".bbr-stat__value,.bbr-stat__label,dt,dd,.bbr-tag").evaluateAll((nodes) =>
            nodes
                .filter((node) => {
                    const rect = node.getBoundingClientRect();
                    return (
                        node.scrollWidth > node.clientWidth + 1 ||
                        (getComputedStyle(node).overflowY !== "visible" && node.scrollHeight > node.clientHeight + 1) ||
                        rect.left < 0 ||
                        rect.right > innerWidth
                    );
                })
                .map((node) => [node.textContent, node.scrollWidth, node.clientWidth, node.scrollHeight, node.clientHeight])
        );
        expect(clipped).toEqual([]);
        const overlaps = await region.locator(".bbr-stat__value").evaluateAll((nodes) =>
            nodes.some((node) => {
                const text = document.createRange();
                text.selectNodeContents(node);
                return text.getBoundingClientRect().bottom > node.nextElementSibling.getBoundingClientRect().top;
            })
        );
        expect(overlaps).toBe(false);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize().width);
}

for (const width of [390, 1280]) {
    test("local summaries at " + width, async ({ page }, info) => {
        const version = info.project.metadata.version;
        await page.setViewportSize({ width, height: 900 });
        await page.goto("/?bulma=" + version + "&case=summary");
        const regions = ["Original", "Light", "Dark"].map((name) => page.getByRole("region", { name }));
        const [plain, light, dark] = regions;
        await expect(dark.getByText("Not assigned")).toBeVisible();
        await page.evaluate(() => document.fonts.ready);
        const file = "artifacts/summary-" + version + "-" + width;
        const before = await Promise.all(regions.map(metrics));
        writeFileSync(file + ".json", JSON.stringify(before, null, 2));
        await page.screenshot({ path: file + ".png", fullPage: true });
        await plain.screenshot({ path: file + "-original.png", animations: "disabled" });
        await readable(page, regions);
        const reference = process.env.BBR_REFERENCE === "true";
        if (!reference) {
            for (const selector of [".bbr-stat", ".bbr-tag.is-success", ".bbr-tag.is-warning", ".bbr-tag:not(.is-success, .is-warning)"]) {
                expect(before[1][selector].background).not.toEqual(before[2][selector].background);
            }
            for (const selector of [".bbr-stat__value", ".bbr-stat__label", "dt", "dd"]) {
                expect(before[1][selector].color).not.toEqual(before[2][selector].color);
            }
            for (const region of [light, dark]) {
                for (const [text, ratio] of await textContrast(region)) expect(ratio, text).toBeGreaterThanOrEqual(4.5);
                await expect(region.locator(".bbr-stat__value").first()).toHaveCSS("font-size", "28px");
                await expect(region.locator(".bbr-tag").first()).toHaveCSS("border-radius", "6px");
                const explicit = await region.evaluate((node) => {
                    const status = node.querySelector(".bbr-tag:not(.is-success, .is-warning)");
                    const sample = status.cloneNode(true);
                    sample.classList.add("is-dark");
                    const colors = () => [getComputedStyle(sample).color, getComputedStyle(sample).backgroundColor];
                    document.body.append(sample);
                    const outside = colors();
                    node.append(sample);
                    const inside = colors();
                    sample.remove();
                    return { inside, outside };
                });
                expect(explicit.inside).toEqual(explicit.outside);
                const metric = region.locator(".bbr-stat").first();
                await metric.evaluate((node) => node.style.setProperty("--bbr-stat-value-size", "23px"));
                await expect(metric.locator(".bbr-stat__value")).toHaveCSS("font-size", "23px");
                await metric.evaluate((node) => node.style.removeProperty("--bbr-stat-value-size"));
            }
        }
        for (const [index, region] of regions.entries()) {
            expect(before[index][".bbr-badge__indicator"].position).toBe("absolute");
            if (region === plain) continue;
            const toggle = region.getByRole("button");
            await toggle.click();
            await expect(toggle).toBeFocused();
            await expect.poll(() => metrics(region)).toEqual(before[0]);
            expect(await metrics(plain)).toEqual(before[0]);
            const neighbor = index === 1 ? 2 : 1;
            expect(await metrics(regions[neighbor])).toEqual(before[neighbor]);
            await toggle.click();
            await expect.poll(() => metrics(region)).toEqual(before[index]);
        }
        await page.addStyleTag({ content: "html {font-size:200%}" });
        await readable(page, regions);
        await page.emulateMedia({ forcedColors: "active" });
        await readable(page, regions);
        await page.screenshot({ path: file + "-forced.png", fullPage: true });
    });
}
