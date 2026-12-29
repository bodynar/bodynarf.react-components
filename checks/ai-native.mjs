import { expect } from "@playwright/test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { check } from "./browser.mjs";
import { patternActions } from "./patterns.mjs";
import { validateProps } from "../scripts/validate-props.mjs";

import { versionPattern } from "../scripts/load-catalog.mjs";
const read = (url) => {
    try {
        return readFileSync(new URL("../dist/" + url, import.meta.url), "utf8");
    } catch (error) {
        throw new Error("Cannot read dist/" + url + ". Run npm run build before browser checks.", {
            cause: error
        });
    }
};
const { version } = JSON.parse(read("api-metadata.json"));
assert.match(version, versionPattern);
const manifest = JSON.parse(read("ai/" + version + "/patterns/index.json"));
assert.equal(manifest.version, version);
const { patterns } = manifest;
assert.ok(Array.isArray(patterns) && patterns.length === 8, "DOC-19 requires eight usage patterns");
const routes = {
    overview: "AI Native",
    llms: "LLMs documentation",
    patterns: "Usage patterns",
    mcp: "MCP Server",
    validator: "API Validator"
};
await check(async (page, base) => {
    const timeout = 9000;
    page.setDefaultTimeout(timeout);
    await page
        .context()
        .grantPermissions(["clipboard-read", "clipboard-write"], { origin: new URL(base).origin });
    const main = page.locator("main");
    const open = async (key) => {
        await page.goto(base + "#/ai-native/" + key);
        await main.getByRole("heading", { level: 1, name: routes[key], exact: true }).waitFor();
    };
    const copy = async (button, expected, { activation = "click", feedback = false } = {}) => {
        assert.ok(["keyboard", "click"].includes(activation), "Unknown copy activation: " + activation);
        await page.bringToFront();
        if (activation === "keyboard") {
            await button.waitFor();
            // Enter the content from its heading without traversing the entire sidebar.
            const heading = main.getByRole("heading", { name: "Start with the documentation index" });
            await heading.evaluate((node) => {
                const initial = node.getAttribute("tabindex");
                node.tabIndex = -1;
                node.focus();
                if (initial === null) node.removeAttribute("tabindex");
                else node.setAttribute("tabindex", initial);
            });
            await page.keyboard.press("Tab");
            const active = await page.evaluate(() => {
                const node = document.activeElement;
                return (
                    node?.tagName +
                    " " +
                    (node?.getAttribute("aria-label") || node?.textContent?.trim().slice(0, 60))
                );
            });
            await expect(button, "Expected Copy URL after Tab, got " + active).toBeFocused({ timeout });
            await page.keyboard.press("Enter");
        } else {
            await button.click();
        }
        if (feedback) {
            await expect(
                main.getByRole("button", { name: "Copied", exact: true }).and(page.locator(":focus"))
            ).toBeVisible({ timeout });
        }
        const reference = await page.evaluateHandle((text) => ({ text }), expected.replaceAll("\r", ""));
        try {
            await expect
                .poll(
                    () =>
                        page.evaluate(async ({ text }) => {
                            try {
                                return (await navigator.clipboard.readText()).replaceAll("\r", "") === text
                                    ? "matched"
                                    : "content differs";
                            } catch (error) {
                                if (error.name === "NotAllowedError") return "clipboard access denied";
                                throw error;
                            }
                        }, reference),
                    { message: "Reading copied documentation", timeout }
                )
                .toBe("matched");
        } finally {
            await reference.dispose();
        }
    };
    const frames = main.frameLocator("iframe[title]");

    for (const width of [1440, 320, 390, 768]) {
        await page.setViewportSize({ width, height: 900 });
        for (const key of Object.keys(routes)) {
            await open(key);
            if (key === "llms") await main.locator("pre").waitFor();
            if (key === "patterns") await frames.getByText("Ada", { exact: true }).waitFor();
            if (key === "mcp") await main.getByText("search_components", { exact: true }).waitFor();
            if (key === "validator") await main.getByText("No errors found").waitFor();
            await page.evaluate(() => document.fonts.ready);
            await page.screenshot({
                path: "test-results/ai-native/" + width + "-" + key + ".png",
                fullPage: true,
                animations: "disabled"
            });
            assert.ok(
                await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
                key + " overflow " + width
            );
        }
        console.log("Five pages", width);
    }
    await page.getByRole("button", { name: "Open navigation menu" }).click();
    const drawer = page.getByRole("dialog");
    await drawer.getByRole("link", { name: "Overview", exact: true }).click();
    await main.getByRole("heading", { level: 1, name: "AI Native" }).waitFor();
    await drawer.waitFor({ state: "hidden" });
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(base + "#/ai-native");
    for (const key of Object.keys(routes)) {
        await main
            .locator('a[href$="/ai-native/' + key + '"]')
            .first()
            .waitFor();
    }
    await page.getByRole("button", { name: "Collapse AI Native" }).press("Enter");
    await page.getByRole("button", { name: "Expand AI Native" }).press("Space");
    await page.keyboard.press("Tab");
    assert.ok((await page.locator(":focus").getAttribute("href"))?.endsWith("/ai-native/overview"));
    await page.keyboard.press("Enter");
    await copy(main.getByRole("button", { name: "Copy URL" }), base + "llms.txt", {
        activation: "keyboard",
        feedback: true
    });
    const links = main.locator("a[target=_blank]");
    assert.equal(await links.count(), 4, "Overview references");
    for (const link of await links.all()) {
        const response = await page.request.get(new URL(await link.getAttribute("href"), base).href);
        assert.ok(response.ok() && !response.headers()["content-type"]?.includes("text/html"));
    }
    await main.getByRole("link", { name: /LLMs documentation Read/ }).click();
    const file = main.getByRole("combobox", { name: "Reference" });
    for (const [id, path] of [
        ["llms-full.txt", "llms-full.txt"],
        ["button", "ai/" + version + "/components/button.md"],
        ["useComplexTable", "ai/" + version + "/hooks/useComplexTable.md"]
    ]) {
        await file.selectOption(id);
        await main
            .locator("a[target=_blank]")
            .filter({ hasText: path.split("/").pop() })
            .waitFor();
        await copy(main.getByRole("button", { name: "Copy text" }), read(path), { feedback: true });
    }
    await page.reload();
    await main.getByRole("link", { name: /useComplexTable.md/ }).waitFor();
    await page.route("**/llms-full.txt", (route) => route.fulfill({ status: 404, body: "Unavailable" }), {
        times: 1
    });
    await file.selectOption("llms-full.txt");
    await main.getByRole("button", { name: "Retry" }).click();
    await main.getByRole("link", { name: /llms-full.txt/ }).waitFor();
    await page.getByRole("button", { name: "Quick search" }).click();
    await page.getByLabel("Search pages").fill("MCP Server");
    await page.keyboard.press("Enter");
    await main.getByText("search_components", { exact: true }).waitFor();
    assert.equal(await main.locator("dt code").count(), 8, "DOC-24 requires eight MCP operations");
    const config = read("mcp.md")
        .match(/```json\s*([\s\S]*?)```/i)?.[1]
        ?.trim();
    assert.ok(config, "Missing MCP config");
    await copy(main.getByTitle("Copy to clipboard json code").first(), config);
    await page.route(
        "**/catalog.json",
        (route) => route.fulfill({ json: { version, schema: 1, entries: [] } }),
        {
            times: 1
        }
    );
    await open("validator");
    await main.getByRole("button", { name: "Retry" }).click();
    const input = main.locator("textarea");
    await input.fill("{");
    await main.getByText(/Enter valid JSON/).waitFor();
    const normalizeIssue = (text) => text.trim().replace(/\s+/g, " ");
    for (const props of [
        { bogus: "private test" },
        { caption: "Go", disabled: "yes" },
        { icon: { name: "check" } }
    ]) {
        await input.fill(JSON.stringify(props));
        const { errors, unchecked } = validateProps(version, "Button", props);
        const status = main.locator("section[role=status]");
        const issues = [...errors, ...unchecked];
        assert.ok(issues.length, "Expected validation diagnostics for " + JSON.stringify(props));
        await expect
            .poll(
                async () => {
                    const rows = await status.locator(":scope > ul > li").allTextContents();
                    return rows.map(normalizeIssue).sort();
                },
                { timeout }
            )
            .toEqual(issues.map(({ path, reason }) => normalizeIssue(path + " " + reason)).sort());
        assert.ok(!page.url().includes("private"));
    }
    await main.getByRole("button", { name: "Reset" }).click();
    await main.getByText("No errors found").waitFor();
    await main.getByRole("combobox", { name: "Component" }).selectOption("ToggleButtonGroup");
    await input.fill(JSON.stringify({ items: [], mode: "multiple", value: "x" }));
    await main.getByRole("status").getByText("props.value", { exact: true }).first().waitFor();
    await main.getByText("Check your input").waitFor();
    await main.getByRole("combobox", { name: "Component" }).selectOption("ComplexTable");
    await main.getByText("props.headings", { exact: true }).waitFor();
    await main.getByRole("link", { name: "ComplexTable API" }).click();
    await main.getByRole("tab", { name: "API", selected: true }).waitFor();
    console.log("Clipboard, links, search, validation and retry passed");
    await open("patterns");
    for (const item of patterns) {
        await main.getByRole("combobox", { name: "Pattern" }).selectOption(item.id);
        await main.getByRole("heading", { name: item.title, exact: true }).waitFor();
        const frame = main.getByTitle(item.title, { exact: true }).contentFrame();
        await patternActions(frame, item.id);
        assert.equal(await page.getByRole("dialog").count(), 0);
        await main.getByRole("button", { name: "Code", exact: true }).click();
        await copy(
            main.getByTitle("Copy to clipboard tsx code"),
            read("ai/" + version + "/patterns/" + item.id + ".tsx")
        );
        await main.getByRole("button", { name: "Result", exact: true }).click();
        await main.getByRole("button", { name: "Reset", exact: true }).click();
        await frame.locator("#preview > div > *").first().waitFor({ state: "attached" });
        console.log("Passed", item.id);
    }
    await main.getByRole("link", { name: "NotificationContainer", exact: true }).click();
    await main.getByRole("link", { name: /notification.md/ }).waitFor();
});
