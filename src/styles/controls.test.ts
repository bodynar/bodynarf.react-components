import { fileURLToPath } from "node:url";

import { compile } from "sass";
import { expect, it } from "vitest";

// jsdom has no layout engine. Check the rules that define the geometry, then verify the rendering in a browser.
const styles = (component: string): string =>
    compile(fileURLToPath(new URL(`../components/${component}/component/style.scss`, import.meta.url))).css;

it("reserves the end of each vertical connector for the arrow and the current marker", () => {
    const css = styles("stepper");
    expect(css).toMatch(/\.bbr-stepper\.is-vertical \.bbr-stepper-connector \{[^}]*height: auto;/);
    expect(css).toMatch(/\.bbr-stepper\.is-vertical \.bbr-stepper-connector\.has-arrow \{[^}]*bottom: 10px;/);
    expect(css).not.toMatch(/\.is-vertical\.is-(?:small|medium|large) \.bbr-stepper-connector \{[^}]*(?:height|bottom):/);
});

it("centers each vertical slider thumb using its actual width and honors the control radius", () => {
    const css = styles("primitives/slider");
    const sizes = Array.from(css.matchAll(/--bbr-slider-thumb-size: ([\d.]+rem);/g), (match) => match[1]);
    expect(sizes).toEqual(["0.75rem", "1.25rem", "1.5rem"]);
    const thumb = css.match(/\.is-vertical::-webkit-slider-thumb \{([^}]*)\}/)?.[1];
    for (const side of ["left", "right"]) {
        expect(thumb).toContain(`margin-${side}: calc((0.5rem - var(--bbr-slider-thumb-size, 1rem)) / 2);`);
    }
    expect(css).toMatch(/\.bbr-slider-output \{[^}]*border-radius: var\(--bbr-radius\);/);
});

it("keeps the Multiselect search above the scrolling list inside the menu height limit", () => {
    const css = styles("multiselect");
    expect(css).toMatch(/\.bbr-multiselect > \.dropdown-menu > \.dropdown-content \{[^}]*display: flex;[^}]*flex-direction: column;/);
    expect(css).toMatch(/\.dropdown-content > ul \{[^}]*min-height: 0;[^}]*overflow: auto;/);
});

it("lets compact menus grow past the trigger and wrap long labels at the available width", () => {
    const css = styles("dropdown");
    const menu = css.split(".bbr-dropdown > .dropdown-menu {")[1]?.split("}")[0];
    expect(menu).toContain("min-width: 100%;");
    expect(menu).toContain("overflow-wrap: anywhere;");
    const compact = css.split(".bbr-dropdown--compact > .dropdown-menu {")[1]?.split("}")[0];
    expect(compact).toContain("width: max-content;");
    expect(compact).not.toContain("min-width: max-content;");
});

it("pairs selected dropdown backgrounds with readable foregrounds for the default theme", () => {
    const css = styles("dropdown");
    for (const name of ["primary", "link", "info", "success", "warning", "danger"]) {
        const selector = `.bbr-dropdown.is-${name}:not(.bbr-dropdown--disabled) .bbr-dropdown-item.is-active`;
        const rule = css.split(selector)[1]?.split("}")[0];
        const text = name === "info" || name === "danger" ? "black" : `${name}-invert`;
        expect(rule).toContain(`background-color: var(--bbr-${name});`);
        expect(rule).toContain(`color: var(--bbr-${text});`);
    }
});
