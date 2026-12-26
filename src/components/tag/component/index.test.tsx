import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";

import Tag from "./index";

describe("Tag (server render)", () => {
    it("renders the tag alone without the delete control", () => {
        const html = renderToString(<Tag content="react" />);

        expect(html).toContain("bbr-tag");
        expect(html).toContain("react");
        expect(html).not.toContain("bbr-tag__group");
        expect(html).not.toContain("bbr-tag__delete");
    });

    it("puts the tag and its delete control into one inline group", () => {
        const html = renderToString(<Tag content="react" onRemove={() => {}} />);

        expect(html).toContain('<span class="bbr-tag__group">');
        expect(html).toMatch(/<span class="bbr-tag__group"><span[^>]*bbr-tag/);
        expect(html).not.toContain("tags");
        expect(html).not.toContain("has-addons");
        expect(html).not.toContain("<div");
    });

    it("names the delete control by removeLabel", () => {
        const html = renderToString(<Tag content="react" onRemove={() => {}} removeLabel="Delete react" />);

        expect(html).toMatch(/<button[^>]*aria-label="Delete react"[^>]*bbr-tag__delete/);
    });

    it("keeps a clickable tag a button inside the group", () => {
        const html = renderToString(<Tag content="react" onClick={() => {}} onRemove={() => {}} />);

        expect(html).toMatch(/<span class="bbr-tag__group"><button[^>]*class="bbr-tag[ "]/);
    });
});
