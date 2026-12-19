import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";

import type { TabItem } from "../types";
import Tabs from "./index";

const items: TabItem[] = [
    { id: "first", caption: "First" },
    { id: "second", caption: "Second" }
];

type Props = React.ComponentProps<typeof Tabs>;
type RenderProps = Omit<Props, "items">;

const render = (props: RenderProps) => renderToString(<Tabs {...props} items={items} />);

/** `aria-selected` of every tab, in the order of the list */
const selection = (html: string): string[] => Array.from(html.matchAll(/aria-selected="(true|false)"/g), ([, value]) => value as string);

describe("Tabs (server render)", () => {
    it("activates the first tab by default", () => {
        expect(selection(render({}))).toEqual(["true", "false"]);
    });

    it("activates the tab of defaultActive", () => {
        expect(selection(render({ defaultActive: items[1] }))).toEqual(["false", "true"]);
    });

    it("follows activeId", () => {
        expect(selection(render({ activeId: "second" }))).toEqual(["false", "true"]);
    });

    it("activates the first tab when activeId names no tab", () => {
        expect(selection(render({ activeId: "removed" }))).toEqual(["true", "false"]);
    });

    it("follows activeId over defaultActive", () => {
        expect(selection(render({ activeId: "first", defaultActive: items[1] }))).toEqual(["true", "false"]);
    });

    it("renders no tabs for an empty list", () => {
        const html = renderToString(<Tabs items={[]} />);

        expect(html).not.toContain('role="tab"');
    });
});
