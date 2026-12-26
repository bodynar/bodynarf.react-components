import { fileURLToPath } from "node:url";

import { renderToString } from "react-dom/server";
import { compile } from "sass";
import { describe, expect, it, vi } from "vitest";

import { ElementPosition } from "@bbr/types";

import FileUpload from "./index";

type RenderProps = Parameters<typeof FileUpload>[0];

const render = (props: RenderProps): string => renderToString(<FileUpload {...props} />);

/** Opening tag of the element that carries the class */
const tagWithClass = (html: string, className: string): string => {
    const index = html.indexOf(`class="${className}`);
    const start = html.lastIndexOf("<", index);

    return html.slice(start, html.indexOf(">", index) + 1);
};

/** Class names of the root of the component */
const rootClasses = (html: string): string[] => {
    const root = tagWithClass(html, "bbr-file");

    return /class="([^"]*)"/.exec(root)?.[1]?.split(" ") ?? [];
};

describe("FileUpload (server render)", () => {
    it("keeps the input inside the label, right before the button", () => {
        const html = render({ placeholder: "Choose file..." });

        const label = html.indexOf('<label class="file-label">');
        const input = html.indexOf(tagWithClass(html, "file-input"));
        const button = html.indexOf('class="file-cta"');

        expect(label).toBeGreaterThan(-1);
        expect(input).toBeGreaterThan(label);
        expect(button).toBeGreaterThan(input);
        expect(html.indexOf("</label>")).toBeGreaterThan(button);
    });

    it("without a selected file shows neither its name nor the clear button", () => {
        const html = render({ placeholder: "Choose file..." });

        expect(html).not.toContain("file-name");
        expect(html).not.toContain("file-clear");
    });

    it("without a selected file shows the placeholder on the button, not the caption of the selected file", () => {
        const button = '<span class="file-label">Choose file...</span>';

        expect(render({ placeholder: "Choose file...", displayFileName: false })).toContain(button);
        expect(render({ placeholder: "Choose file...", fileSelectedCaption: "Pick another", displayFileName: false })).toContain(button);
    });

    it("marks the root with the layout: the name, the boxed style, the side", () => {
        const head = ["bbr-file", "bbr-fileUpload", "file"];
        const tail = ["is-normal"];

        expect(rootClasses(render({ placeholder: "Choose file..." }))).toEqual([...head, "has-name", ...tail]);
        expect(rootClasses(render({ placeholder: "Choose file...", displayFileName: false }))).toEqual([...head, ...tail]);
        expect(rootClasses(render({ placeholder: "Choose file...", boxed: true }))).toEqual([...head, "has-name", "is-boxed", ...tail]);
        expect(rootClasses(render({ placeholder: "Choose file...", alignment: ElementPosition.Right }))).toEqual([
            ...head,
            "has-name",
            "is-right",
            ...tail
        ]);
    });

    it("gives the input the attributes of the field; the name defaults to the identifier", () => {
        const html = render({
            placeholder: "Choose a file...",
            id: "avatar",
            accept: "image/*",
            required: true,
            hint: { content: "Up to 5 MB" }
        });

        const input = tagWithClass(html, "file-input");

        expect(input).toContain('type="file"');
        expect(input).toContain('id="avatar"');
        expect(input).toContain('name="avatar"');
        expect(input).toContain('accept="image/*"');
        expect(input).toContain('required=""');
        expect(input).toContain('aria-describedby="avatar-hint"');
        expect(html).toContain('id="avatar-hint"');
    });

    it("names the input after `name` when it is set", () => {
        expect(tagWithClass(render({ placeholder: "Choose a file...", id: "avatar", name: "photo" }), "file-input")).toContain(
            'name="photo"'
        );
    });

    it("renders nothing for the boxed style with the right alignment", () => {
        const warn = vi.spyOn(console, "warn").mockImplementation(() => {});

        // Such props do not compile: the combination reaches the component at runtime only
        const invalid = { placeholder: "Choose file...", boxed: true, alignment: ElementPosition.Right } as unknown as RenderProps;

        expect(render(invalid)).toBe("");
        expect(warn).toHaveBeenCalledWith("[FileUpload] Boxed style cannot be used with the Right alignment");

        warn.mockRestore();
    });
});

describe("FileUpload styles", () => {
    const css = compile(fileURLToPath(new URL("./style.scss", import.meta.url))).css;

    it("draw the ring of the focused input around the whole component, whatever brought the focus", () => {
        // The label clips everything beyond its edges, so a ring on the button inside it is not seen
        expect(css).not.toContain(".file-input:focus-visible");

        expect(css).toMatch(
            /\.bbr-file:has\(\.file-input:focus\) \{[^}]*outline: 2px solid var\(--bbr-focus-ring\);[^}]*outline-offset: 2px;/
        );
    });

    it("in the boxed style stack the button and the row of the name with the cross in one column", () => {
        expect(css).toMatch(
            /\.bbr-file\.has-name\.is-boxed \{[^}]*display: grid;[^}]*width: fit-content;[^}]*grid-template-columns: minmax\(0, max-content\);/
        );
        expect(css).toMatch(/\.bbr-file\.has-name\.is-boxed \.bbr-file__name-group \{[^}]*display: flex;[^}]*min-width: 100%;/);

        // The cross is a part of the row stretched to its height, not a neighbor pinned to the corner of the name box
        expect(css).toMatch(/\.bbr-file\.has-name\.is-boxed \.file-clear \{[^}]*align-self: stretch;/);
        expect(css).not.toMatch(/align-items: end|padding-bottom: 0\.75rem/);
    });

    it("keep the rules of the cross in the row layouts away from the boxed style", () => {
        const rowRules = Array.from(css.matchAll(/^([^{]*\.file-clear) \{/gm), ([, selector]) => selector?.trim() ?? "").filter(
            (selector) => selector.includes(".has-name") && !selector.includes(".is-boxed .file-clear")
        );

        expect(rowRules.length).toBeGreaterThan(0);

        for (const selector of rowRules) {
            expect(selector).toMatch(/\.has-name(\.is-right)?:not\(\.is-boxed\)/);
        }
    });

    it("give the name that stands outside the label the disabled look of the label", () => {
        expect(css).toMatch(
            /\.bbr-file\.has-name\.is-boxed\.is-disabled \.bbr-file__name-group \{[^}]*background-color: var\(--bbr-background\);[^}]*color: var\(--bbr-grey\);/
        );
        expect(css).toMatch(/\.bbr-file\.has-name\.is-boxed\.is-disabled \.bbr-file__name-text \{[^}]*cursor: not-allowed;/);
    });
});
