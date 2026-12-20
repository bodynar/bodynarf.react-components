import { type ComponentProps } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";

import Badge from "./index";

const render = (props: Partial<ComponentProps<typeof Badge>> = {}) => renderToString(<Badge {...props}>Mail</Badge>);

const indicators = (html: string): string[] =>
    Array.from(html.matchAll(/<span class="([^"]*bbr-badge__indicator[^"]*)">([^<]*)<\/span>/g), (match) => `${match[1]}|${match[2]}`);

describe("Badge (server render)", () => {
    it("renders no indicator without a value and without the dot", () => {
        expect(indicators(render())).toHaveLength(0);
        expect(render()).toContain("Mail");
    });

    it("shows the zero by default and hides it with showZero={false}", () => {
        expect(indicators(render({ value: 0 }))).toHaveLength(1);
        expect(indicators(render({ value: 0 }))[0]).toMatch(/\|0$/);
        expect(indicators(render({ value: 0, showZero: false }))).toHaveLength(0);
        expect(indicators(render({ value: 1, showZero: false }))[0]).toMatch(/\|1$/);
    });

    it("replaces a value over the maximum with the maximum and a plus sign", () => {
        expect(indicators(render({ value: 150 }))[0]).toMatch(/\|99\+$/);
        expect(indicators(render({ value: 150, max: 1000 }))[0]).toMatch(/\|150$/);
    });

    it("renders the dot whatever the value is", () => {
        expect(indicators(render({ dot: true }))).toHaveLength(1);
        expect(indicators(render({ dot: true, showZero: false }))[0]).toContain("bbr-badge__indicator--dot");
    });

    it("renders nothing while hidden", () => {
        expect(indicators(render({ value: 3, hidden: true }))).toHaveLength(0);
        expect(indicators(render({ dot: true, hidden: true }))).toHaveLength(0);
    });
});
