import { fileURLToPath } from "node:url";

import { renderToString } from "react-dom/server";
import { compile } from "sass";
import { describe, expect, it } from "vitest";

import FloatButton from "./index";
import { FloatButtonShape } from "../types";

const render = (props: Parameters<typeof FloatButton>[0]): string => renderToString(<FloatButton {...props} />);

describe("FloatButton styles", () => {
    const css = compile(fileURLToPath(new URL("./style.scss", import.meta.url))).css;

    it("grow the caption with the size of the button", () => {
        expect(css).toMatch(/\.bbr-float-button__caption \{[^}]*font-size: 0\.875rem;/);
        expect(css).toMatch(/\.bbr-float-button\.is-small \.bbr-float-button__caption \{[^}]*font-size: 0\.75rem;/);
        expect(css).toMatch(/\.bbr-float-button\.is-medium \.bbr-float-button__caption \{[^}]*font-size: 1rem;/);
        expect(css).toMatch(/\.bbr-float-button\.is-large \.bbr-float-button__caption \{[^}]*font-size: 1\.25rem;/);
    });

    it("give every shape its radius; the round shape stays a pill with a caption", () => {
        expect(css).toMatch(/button\.bbr-float-button\.button\.bbr-float-button--circle \{[^}]*border-radius: 50%;/);
        expect(css).toMatch(
            /button\.bbr-float-button\.button\.bbr-float-button--circle\.has-caption \{[^}]*border-radius: var\(--bbr-radius-pill\);/
        );
        expect(css).toMatch(/button\.bbr-float-button\.button\.bbr-float-button--rounded \{[^}]*border-radius: var\(--bbr-radius\);/);
        expect(css).toMatch(/button\.bbr-float-button\.button\.bbr-float-button--square \{[^}]*border-radius: 0;/);

        // Bulma narrows the radius of a small button with a selector of three classes: every rule of a shape starts with the element
        expect(css).not.toMatch(/^\.bbr-float-button\.button\.bbr-float-button--/m);
    });
});

describe("FloatButton (server render)", () => {
    it("with a caption only: no icon, the caption stays in the pill", () => {
        const html = render({ caption: "Add" });

        expect(html).not.toContain("bbr-icon");
        expect(html).toContain("has-caption");
        expect(html).toContain('<span class="bbr-float-button__caption">Add</span>');
    });

    it("with an icon and a caption: the icon goes before the caption", () => {
        const html = render({ icon: "plus-lg", caption: "Add" });

        const icon = html.indexOf("bi-plus-lg");
        const caption = html.indexOf("bbr-float-button__caption");

        expect(icon).toBeGreaterThan(-1);
        expect(caption).toBeGreaterThan(icon);
        expect(html).toContain("has-caption");
    });

    it("with an icon only: no caption and no pill class", () => {
        const html = render({ icon: "plus-lg", title: "Add" });

        expect(html).toContain("bi-plus-lg");
        expect(html).not.toContain("bbr-float-button__caption");
        expect(html).not.toContain("has-caption");
    });

    it("marks the root with the shape: round by default, the other two by the prop", () => {
        const shapes = (html: string): string[] => html.match(/bbr-float-button--[\w-]+/g) ?? [];

        expect(shapes(render({ icon: "plus-lg" }))).toContain("bbr-float-button--circle");
        expect(shapes(render({ icon: "plus-lg", shape: FloatButtonShape.Rounded }))).toContain("bbr-float-button--rounded");
        expect(shapes(render({ icon: "plus-lg", shape: FloatButtonShape.Square }))).toContain("bbr-float-button--square");

        expect(shapes(render({ icon: "plus-lg", shape: FloatButtonShape.Square }))).not.toContain("bbr-float-button--circle");
    });
});
