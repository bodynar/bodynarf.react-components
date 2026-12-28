import { TreeView } from "@bodynarf/react.components";
import { useState } from "react";
import type { DemoProps } from "../configs";

const Example = ({ values }: DemoProps) => {
    const [selected, setSelected] = useState(() => new Set<string>());
    const [expanded, setExpanded] = useState(() => new Set(["team"]));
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
            onToggleExpand={(id, on) =>
                setExpanded((current) => {
                    const next = new Set(current);
                    if (on) next.add(id);
                    else next.delete(id);
                    return next;
                })
            }
            onSelectionChange={setSelected}
        />
    );
};
export default Example;
