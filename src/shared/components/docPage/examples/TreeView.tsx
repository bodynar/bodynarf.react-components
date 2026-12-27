import { TreeView } from "@bodynarf/react.components";
import { useState } from "react";
import type { DemoProps } from "../configs";

const Example = ({ values }: DemoProps) => {
    const [selected, setSelected] = useState(new Set<string>());
    const [expanded, setExpanded] = useState(new Set(["team"]));
    return (
        <TreeView
            nodes={
                values.nodes === "Empty"
                    ? []
                    : [{ id: "team", label: String(values.nodes), children: [{ id: "member", label: "Ada" }] }]
            }
            multiSelect={!!values.multiSelect}
            expandedIds={expanded}
            selectedIds={selected}
            onToggleExpand={(id, on) => setExpanded(on ? new Set([id]) : new Set())}
            onSelectionChange={setSelected}
        />
    );
};
export default Example;
