import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";

import type { TreeNode } from "../types";
import TreeView from "./index";

const NODES: TreeNode[] = [
    {
        id: "folder",
        label: "Folder",
        children: [
            { id: "file", label: "File" },
            { id: "locked", label: "Locked", disabled: true }
        ]
    },
    { id: "loose", label: "Loose" }
];

const EXPANDED = new Set(["folder"]);

const getCheckboxAttributes = (html: string): Array<string> =>
    Array.from(html.matchAll(/<input[^>]*type="checkbox"[^>]*>/g), ([input]) => input);

describe("TreeView (server render)", () => {
    describe("checkboxes", () => {
        it("every checkbox is named by the label of its node", () => {
            const labels = getCheckboxAttributes(renderToString(<TreeView nodes={NODES} expandedIds={EXPANDED} showCheckboxes />)).map(
                (input) => input.match(/ aria-label="([^"]*)"/)?.[1]
            );

            expect(labels).toEqual(["Folder", "File", "Locked", "Loose"]);
        });

        it("take the form name from the configuration", () => {
            const names = getCheckboxAttributes(
                renderToString(<TreeView nodes={NODES} expandedIds={EXPANDED} showCheckboxes checkboxConfig={{ name: "tree" }} />)
            ).map((input) => input.match(/ name="([^"]*)"/)?.[1]);

            expect(names).toEqual(["tree", "tree", "tree", "tree"]);
        });

        it("are named by the generated id without the configuration", () => {
            const names = getCheckboxAttributes(renderToString(<TreeView nodes={NODES} showCheckboxes />)).map(
                (input) => input.match(/ name="([^"]*)"/)?.[1]
            );

            expect(names).toHaveLength(2);
            expect(names.every((name) => name !== undefined && name.length > 0)).toBe(true);
        });

        it("are shown by the configuration alone", () => {
            expect(getCheckboxAttributes(renderToString(<TreeView nodes={NODES} checkboxConfig={{ rounded: true }} />))).toHaveLength(2);
        });

        it("are not rendered without the checkboxes", () => {
            expect(getCheckboxAttributes(renderToString(<TreeView nodes={NODES} />))).toEqual([]);
        });
    });
});
