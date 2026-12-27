import { useState } from "react";
import { TreeView, ContextMenu } from "@bodynarf/react.components";
const App = () => {
    const [expanded, setExpanded] = useState(new Set(["folder"]));
    const [selected, setSelected] = useState(new Set<string>());
    const [summary, setSummary] = useState("");
    return (
        <>
            <ContextMenu
                items={[
                    {
                        key: "inspect",
                        label: "Inspect selection",
                        onClick: () => setSummary([...selected].join(", ") || "No selection")
                    }
                ]}
            >
                <div>
                    <TreeView
                        nodes={[{ id: "folder", label: "Folder", children: [{ id: "draft", label: "Draft" }] }]}
                        expandedIds={expanded}
                        onToggleExpand={(id, on) => setExpanded(on ? new Set([id]) : new Set())}
                        selectedIds={selected}
                        onSelectionChange={setSelected}
                    />
                </div>
            </ContextMenu>
            <output>{summary}</output>
        </>
    );
};
export default App;
