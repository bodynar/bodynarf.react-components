import { useState } from "react";
import { ComplexTable, ActionBar } from "@bodynarf/react.components";
const App = () => {
    const [rows, setRows] = useState(["Notes", "Plan"].map((id) => ({ id, name: id })));
    const [selected, setSelected] = useState<string[]>([]);
    return (
        <>
            <ComplexTable
                items={rows}
                headings={[{ name: "name", caption: "Document", sortable: false }]}
                noItemsCaption="No documents"
                selectedRows={selected}
                onSelectionChange={setSelected}
                selectionBarConfig={{
                    type: "Button list",
                    selectedCountPlaceholder: (n) => n + " selected",
                    actions: [{ caption: "Clear", onClick: () => setSelected([]) }]
                }}
            />
            <ActionBar
                open={selected.length > 0}
                content={selected.length + " selected"}
                actions={[
                    {
                        caption: "Archive",
                        onClick: () => {
                            setRows(rows.filter((r) => !selected.includes(r.id)));
                            setSelected([]);
                        }
                    }
                ]}
            />
        </>
    );
};
export default App;
