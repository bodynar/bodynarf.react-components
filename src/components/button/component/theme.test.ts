import { fileURLToPath } from "node:url";

import { compile } from "sass";
import { expect, it } from "vitest";

it("keeps every opt-in Button rule behind a parent style query", () => {
    const css = compile(fileURLToPath(new URL("./style.scss", import.meta.url))).css;
    const groups = css.split("@container ");
    const base = groups.shift();

    expect(base).not.toContain("data-bbr-theme");
    expect(groups.length).toBeGreaterThan(0);
    for (const group of groups) {
        expect(group).toMatch(/^style\(--bbr-button-/);
        expect(group).not.toMatch(/!important|\bpadding\s*:|\bfont-size\s*:/);

        for (const line of group.split("\n").filter((text) => text.includes(".bbr-button"))) {
            expect(line.trim()).toMatch(/^\[data-bbr-theme\] \.bbr-button\.button/);
        }
    }
    expect(css).toContain("min-height: var(--bbr-button-height-normal)");
    expect(css).toContain("outline: 2px solid var(--bbr-focus-ring)");
});
