import { type ComponentProps } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";

import TagGroup from "./index";

const render = (props: Partial<ComponentProps<typeof TagGroup>> = {}) =>
    renderToString(<TagGroup {...props} value={["one", "two"]} onChange={() => {}} />);

const fields = (html: string): string[] => Array.from(html.matchAll(/<input ([^>]*)>/g), ([, attributes]) => attributes as string);

describe("TagGroup (server render)", () => {
    it("binds the label to the field", () => {
        const html = render({ label: "Topics", id: "topics" });

        expect(html).toContain('<label class="bbr-tag-group__label" for="topics">Topics</label>');
        expect(fields(html)[0]).toContain('id="topics"');
    });

    it("gives the field a generated id", () => {
        expect(fields(render())[0]).toMatch(/id="bbr-/);
    });

    it("submits the tags joined by commas from a hidden input with the name", () => {
        const hidden = fields(render({ name: "topics" })).find((field) => field.includes('type="hidden"'));

        expect(hidden).toContain('name="topics"');
        expect(hidden).toContain('value="one,two"');
    });

    it("renders no hidden input without a name", () => {
        expect(fields(render()).some((field) => field.includes('type="hidden"'))).toBe(false);
    });

    it("renders the label and the field only while the tags can be added", () => {
        const withoutField = render({ label: "Topics", addable: false });

        expect(fields(withoutField)).toHaveLength(0);
        expect(withoutField).not.toContain("bbr-tag-group__label");

        const disabled = render({ label: "Topics", disabled: true });

        expect(fields(disabled)).toHaveLength(0);
        expect(disabled).not.toContain("bbr-tag-group__label");
    });

    it("keeps the field in the document when the list is full", () => {
        const [field] = fields(render({ maxTags: 2 }));

        expect(field).toMatch(/\breadonly=""/i);
        expect(field).toContain('tabindex="-1"');
        expect(render()).not.toContain("bbr-tag-group__input-control--full");
    });

    it("removes the delete button of every tag when the tags cannot be removed", () => {
        expect(render()).toContain('aria-label="Remove"');
        expect(render({ removable: false })).not.toContain('aria-label="Remove"');
        expect(render({ disabled: true })).not.toContain('aria-label="Remove"');
    });
});
