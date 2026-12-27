import { ComplexTable } from "@bodynarf/react.components";
import { useState } from "react";

const App = () => {
    const [page, setPage] = useState(1);
    const rows = ["Ada", "Bob", "Eve"].map((name) => ({ id: name, name }));
    return (
        <ComplexTable
            items={rows.slice(page * 2 - 2, page * 2)}
            headings={[{ name: "name", caption: "Name", sortable: false }]}
            noItemsCaption="Empty"
            pagesCount={2}
            currentPage={page}
            onPageChange={setPage}
        />
    );
};
export default App;
