import { fileURLToPath } from "node:url";

import { renderToString } from "react-dom/server";
import { compile } from "sass";
import { describe, expect, it } from "vitest";

import Dropzone from "./index";

type RenderProps = Parameters<typeof Dropzone>[0];

const render = (props: RenderProps): string => renderToString(<Dropzone {...props} />);

/** Opening tag of the element that carries the class */
const tagWithClass = (html: string, className: string): string => {
    const index = html.indexOf(`class="${className}`);
    const start = html.lastIndexOf("<", index);

    return html.slice(start, html.indexOf(">", index) + 1);
};

describe("Dropzone (server render)", () => {
    it("is the focusable element itself: a button in the Tab order", () => {
        const zone = tagWithClass(render({}), "bbr-dropzone");

        expect(zone.startsWith("<div")).toBe(true);
        expect(zone).toContain('role="button"');
        expect(zone).toContain('tabindex="0"');
        expect(zone).not.toContain("aria-disabled");
    });

    it("leaves the Tab order and reports it when disabled", () => {
        const zone = tagWithClass(render({ disabled: true }), "bbr-dropzone");

        expect(zone).toContain("is-disabled");
        expect(zone).toContain('aria-disabled="true"');
        expect(zone).not.toContain("tabindex");
    });

    it("hides the file input inside the zone", () => {
        const html = render({ id: "docs", name: "attachments", accept: "image/*", multiple: true });

        const input = tagWithClass(html, "bbr-dropzone__input");
        const inputAt = html.indexOf(input);

        expect(html.startsWith(tagWithClass(html, "bbr-dropzone"))).toBe(true);
        expect(inputAt).toBeGreaterThan(html.indexOf(">"));
        expect(inputAt).toBeLessThan(html.indexOf("</div>"));
        expect(input).toContain('type="file"');
        expect(input).toContain('id="docs-input"');
        expect(input).toContain('name="attachments"');
        expect(input).toContain('accept="image/*"');
        expect(input).toContain('multiple=""');
    });

    it("names the input after the zone when the name is not set", () => {
        expect(tagWithClass(render({ id: "docs" }), "bbr-dropzone__input")).toContain('name="docs"');
    });

    it("shows the default text and description, or the own ones", () => {
        const defaults = render({});

        expect(defaults).toContain('<span class="bbr-dropzone__text">Drop files here or click to browse</span>');
        expect(defaults).not.toContain("bbr-dropzone__description");

        const custom = render({ text: "Drop your documents", description: "PDF or images" });

        expect(custom).toContain('<span class="bbr-dropzone__text">Drop your documents</span>');
        expect(custom).toContain('<span class="bbr-dropzone__description">PDF or images</span>');
    });
});

describe("Dropzone styles", () => {
    const css = compile(fileURLToPath(new URL("./style.scss", import.meta.url))).css;

    it("mark a zone in focus with the border of a focused field, whatever brought the focus", () => {
        expect(css).toMatch(
            /\.bbr-dropzone:focus:not\(\.is-disabled\):not\(\.is-drag-accept\):not\(\.is-drag-reject\) \{[^}]*border-color: var\(--bbr-focus-ring\);[^}]*color: var\(--bbr-text\);/
        );
    });

    it("add the ring from the keyboard only", () => {
        expect(css).toMatch(/\.bbr-dropzone:focus-visible \{[^}]*outline: 2px solid var\(--bbr-focus-ring\);/);
    });
});
