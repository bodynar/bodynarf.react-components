import { useState } from "react";
import { ComplexTable, useComplexTable } from "@bodynarf/react.components";
const people = ["Ada", "Bob", "Eve"].map((name) => ({ id: name, name }));
const pageSize = 2;
const App = () => {
    const [rows, setRows] = useState(() => people.slice(0, pageSize));
    const { tableProps, error } = useComplexTable({
        pageSize,
        totalCount: people.length,
        loadPage: async ({ search, offset, limit, signal }) => {
            const term = search?.trim().toLowerCase() ?? "";
            const matches = people.filter((p) => p.name.toLowerCase().includes(term));
            signal?.throwIfAborted();
            setRows(matches.slice(offset, offset + limit));
            return matches.length;
        }
    });
    return (
        <>
            {error != null && <p role="alert">Could not load people</p>}
            <ComplexTable
                {...tableProps}
                items={rows}
                headings={[{ name: "name", caption: "Name", sortable: false }]}
                searchConfig={{ searchPlaceholder: "Find people", noItemsFoundBySearchCaption: "No matches" }}
                noItemsCaption="No people"
            />
        </>
    );
};
export default App;
