import { renderToString } from "react-dom/server";
import { expect, it } from "vitest";

import Badge from "@bbr/components/badge";
import DataList from "@bbr/components/dataList";
import Tag from "@bbr/components/tag";
import { ElementColor, ElementSize } from "@bbr/types";

import Stat from "./index";

it.each([ElementSize.Small, ElementSize.Normal, ElementSize.Medium, ElementSize.Large])(
    "retains the %s metric size and content order",
    (size) => {
        const html = renderToString(<Stat value={12345678} label="Courses" size={size} />);
        expect(html).toContain(size === ElementSize.Normal ? 'class="bbr-stat box"' : "bbr-stat--" + size);
        expect(html).toMatch(/bbr-stat__value">12345678<\/p><p class="bbr-stat__label">Courses</);
    }
);

it.each([
    ["Published", ElementColor.Success],
    ["Draft", ElementColor.Warning],
    ["Archived", ElementColor.Default]
] as const)("renders %s as text once with a decorative dot", (content, style) => {
    const html = renderToString(<Tag content={content} style={style} iconLeft={{ name: "circle-fill" }} />);
    expect(html).toMatch(/^<span class="bbr-tag tag/);
    const classes = html.split('"')[1]?.split(" ");
    if (style === ElementColor.Default) expect(classes).toEqual(["bbr-tag", "tag"]);
    else expect(classes).toContain(style === ElementColor.Success ? "is-success" : "is-warning");
    expect(html).toMatch(/<i [^>]*aria-hidden="true"[^>]*bi-circle-fill/);
    expect(html.split(content)).toHaveLength(2);
    expect(html).not.toMatch(/<button|aria-label|bbr-badge|tag is-small/);
});

it("keeps the overlay separate from the term and description of a single property", () => {
    const html = renderToString(
        <>
            <Badge value={3}>Updates</Badge>
            <DataList>
                <DataList.Item>
                    <DataList.Label>Status</DataList.Label>
                    <DataList.Value>
                        <Tag content="Draft" size={ElementSize.Medium} />
                    </DataList.Value>
                </DataList.Item>
            </DataList>
        </>
    );
    expect(html).toMatch(/class="bbr-badge">Updates<span class="bbr-badge__indicator[^"]*">3<\/span><\/div><dl/);
    expect(html).toMatch(/<dt[^>]*>Status<\/dt><dd[^>]*><span class="bbr-tag tag is-medium">Draft<\/span><\/dd>/);
});
