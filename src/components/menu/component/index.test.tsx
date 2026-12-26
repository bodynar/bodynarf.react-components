import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";

import type { MenuSectionConfig } from "../types";
import Menu from "./index";

const sections: MenuSectionConfig[] = [
    {
        items: [
            { id: "link", label: "With address", href: "/path" },
            { id: "action", label: "Without address" },
            { id: "off", label: "Disabled with address", href: "/off", disabled: true },
            { id: "off-action", label: "Disabled without address", disabled: true }
        ]
    }
];

const render = (activeItemId?: string) => renderToString(<Menu sections={sections} activeItemId={activeItemId} />);

/** The opening tag of the item with the label */
const tagOf = (html: string, label: string): string => {
    const index = html.indexOf(label);
    const start = html.lastIndexOf("<", index);

    return html.slice(start, index);
};

describe("Menu (server render)", () => {
    it("renders an item with an address as a link", () => {
        const tag = tagOf(render(), "With address");

        expect(tag.startsWith("<a")).toBe(true);
        expect(tag).toContain('href="/path"');
        expect(tag).not.toContain("aria-disabled");
    });

    it("renders an item without an address as a button, not as a link to #", () => {
        const html = render();
        const tag = tagOf(html, "Without address");

        expect(tag.startsWith('<button type="button"')).toBe(true);
        expect(tag).toContain("bbr-menu__item");
        expect(html).not.toContain('href="#"');
    });

    it("reports aria-disabled only on a disabled item", () => {
        const html = render();

        expect(tagOf(html, "Disabled with address")).toContain('aria-disabled="true"');
        expect(tagOf(html, "Disabled without address")).toContain('aria-disabled="true"');
        expect(html.match(/aria-disabled/g)).toHaveLength(2);
    });

    it("marks the active item with aria-current", () => {
        expect(tagOf(render("action"), "Without address")).toContain('aria-current="page"');
        expect(render().match(/aria-current/g)).toBeNull();
    });
});
