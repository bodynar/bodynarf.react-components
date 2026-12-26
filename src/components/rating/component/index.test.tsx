import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";

import Rating from "./index";

const root = (html: string): string => html.slice(0, html.indexOf(">") + 1);

describe("Rating (server render)", () => {
    it("is a slider in the Tab order while the value can change", () => {
        const html = renderToString(<Rating value={3} onChange={() => {}} />);

        expect(root(html)).toContain('role="slider"');
        expect(root(html)).toContain('tabindex="0"');
        expect(root(html)).toContain('aria-readonly="false"');
        expect(root(html)).not.toContain("bbr-rating--readonly");
        expect(html.match(/bbr-rating__star--full/g)).toHaveLength(3);
    });

    it.each([
        ["without onChange", renderToString(<Rating value={3} />)],
        ["with readonly", renderToString(<Rating value={3} onChange={() => {}} readonly />)]
    ])("is shown as is %s: no hover, no Tab stop", (_, html) => {
        expect(root(html)).toContain("bbr-rating--readonly");
        expect(root(html)).toContain('aria-readonly="true"');
        expect(root(html)).not.toContain("tabindex");
    });
});
