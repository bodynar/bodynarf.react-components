import { FC, useState, useCallback, useEffect, useRef } from "react";

import ComplexTable from "@bodynarf/react.components/components/complexTable";
import { ComplexTableItem, ComplexTableItemProps, TableHeading, type PagedRequest, useComplexTable } from "@bodynarf/react.components";

import LocalTables from "./themes";

// ---------- Data types ----------

type Employee = ComplexTableItem & {
    name: string;
    department: string;
    role: string;
    salary: number;
    active: boolean;
};

// ---------- Mock data ----------

const ALL_EMPLOYEES: Array<Employee> = Array.from({ length: 47 }, (_, i) => ({
    id: String(i + 1),
    name: ["Alice", "Bob", "Carol", "David", "Eve", "Frank", "Grace", "Henry"][i % 8] + " " + String(i + 1),
    department: ["Engineering", "Design", "Marketing", "HR", "Finance"][i % 5],
    role: ["Developer", "Designer", "Manager", "Analyst", "Lead"][i % 5],
    salary: 50000 + (i % 10) * 5000,
    active: i % 7 !== 0
}));

const HEADINGS: Array<TableHeading> = [
    { caption: "ID", sortable: true, name: "id" },
    { caption: "Name", sortable: true, name: "name" },
    { caption: "Department", sortable: true, name: "department" },
    { caption: "Role", sortable: true, name: "role" },
    { caption: "Salary", sortable: true, name: "salary" },
    { caption: "Active", sortable: false, name: "active" }
];

const PAGE_SIZE = 10;

/** Search query "restored from storage" for the debounce example */
const RESTORED_QUERY = "Alice";

const SEARCH_DEBOUNCE_MS = 400;

// ---------- Mock server query ----------

// Simulates a server-side filtering, sorting and pagination
const queryEmployees = async (params: PagedRequest, source: Array<Employee> = ALL_EMPLOYEES) => {
    let data = [...source];

    if (params.search) {
        const q = params.search.toLowerCase();
        data = data.filter(
            (e) => e.name.toLowerCase().includes(q) || e.department.toLowerCase().includes(q) || e.role.toLowerCase().includes(q)
        );
    }

    if (params.sortBy) {
        data.sort((a, b) => {
            const key = params.sortBy as keyof Employee;
            const cmp = String(a[key]).localeCompare(String(b[key]), undefined, { numeric: true });
            return params.sortOrder === "desc" ? -cmp : cmp;
        });
    }

    return { page: data.slice(params.offset, params.offset + params.limit), total: data.length };
};

const RESTORED_MATCHES = ALL_EMPLOYEES.filter((e) => e.name.includes(RESTORED_QUERY));

const ACTION_POOL = ALL_EMPLOYEES.slice(0, 12);
const ACTION_PAGE_SIZE = 5;
const ACTION_HEADINGS = HEADINGS.slice(0, 4);

// ---------- Row component ----------

const EmployeeRow: FC<ComplexTableItemProps<Employee>> = ({ item, selectionCell }) => (
    <tr>
        {selectionCell}
        <td>{item.id}</td>
        <td>{item.name}</td>
        <td>{item.department}</td>
        <td>{item.role}</td>
        <td>${item.salary.toLocaleString()}</td>
        <td>
            <span className={`tag ${item.active ? "is-success" : "is-danger"}`}>{item.active ? "Active" : "Inactive"}</span>
        </td>
    </tr>
);

// ---------- Example ----------

const SECOND_PAGE = ALL_EMPLOYEES.slice(PAGE_SIZE, 2 * PAGE_SIZE);
const EMPTY_PAGE: Array<Employee> = [];

/** The page owner decides when a response is accepted and which control announces it. */
const ResultAnnouncements: FC = () => {
    const [result, setResult] = useState<{ key: number; text: string; empty: boolean; external: boolean }>();
    const [updates, setUpdates] = useState(0);

    const accept = (text: string, empty = false, external = false) => {
        setResult((previous) => ({ key: (previous?.key ?? 0) + 1, text, empty, external }));
    };

    return (
        <div className="box">
            <h2 className="subtitle is-5">Accepted page announcements</h2>
            <p className="mb-3">
                With a screen reader, accept the same page twice. Each response has a new key. Re-rendering keeps the key. The search panel
                can also announce results on its own.
            </p>
            <div className="buttons">
                <button type="button" className="button" onClick={() => accept("47 employees, page 2 of 5")}>
                    Accept page
                </button>
                <button type="button" className="button" onClick={() => setUpdates((value) => value + 1)}>
                    Re-render
                </button>
                <button type="button" className="button" onClick={() => accept("Page 2")}>
                    Unknown total
                </button>
                <button type="button" className="button" onClick={() => accept("Aucun résultat", true)}>
                    No results in French
                </button>
                <button type="button" className="button" onClick={() => accept("Search found 47 employees", false, true)}>
                    Announce from search
                </button>
            </div>
            <p className="help">Re-renders requested: {updates}</p>
            <p aria-live="polite" aria-atomic="true">
                {result?.external && <span key={result.key}>{result.text}</span>}
            </p>
            <ComplexTable
                headings={HEADINGS}
                noItemsCaption="No employees"
                itemComponent={EmployeeRow}
                items={result?.empty ? EMPTY_PAGE : SECOND_PAGE}
                resultAnnouncement={result?.external ? undefined : result}
            />
        </div>
    );
};

const ComplexTableExamples: FC = () => {
    const [items, setItems] = useState<Array<Employee>>(ALL_EMPLOYEES.slice(0, PAGE_SIZE));
    const [restoredItems, setRestoredItems] = useState<Array<Employee>>(RESTORED_MATCHES.slice(0, PAGE_SIZE));
    const [lastQuery, setLastQuery] = useState(RESTORED_QUERY);
    const [buttonItems, setButtonItems] = useState<Array<Employee>>(ALL_EMPLOYEES.slice(0, PAGE_SIZE));
    const [buttonQuery, setButtonQuery] = useState("(none)");
    const [buttonRequests, setButtonRequests] = useState(0);
    const [shrinkingPool, setShrinkingPool] = useState<Array<Employee>>(ALL_EMPLOYEES);
    const [shrinkingItems, setShrinkingItems] = useState<Array<Employee>>(ALL_EMPLOYEES.slice(0, PAGE_SIZE));

    const loadPage = useCallback(async (params: PagedRequest) => {
        const { page, total } = await queryEmployees(params);
        params.signal?.throwIfAborted();

        setItems(page);
        return total;
    }, []);

    const loadRestoredPage = useCallback(async (params: PagedRequest) => {
        const { page, total } = await queryEmployees(params);
        params.signal?.throwIfAborted();

        setRestoredItems(page);
        setLastQuery(params.search ?? "(empty)");
        return total;
    }, []);

    const loadButtonPage = useCallback(async (params: PagedRequest) => {
        const { page, total } = await queryEmployees(params);
        params.signal?.throwIfAborted();

        setButtonItems(page);
        setButtonQuery(params.search ?? "(empty)");
        setButtonRequests((count) => count + 1);
        return total;
    }, []);

    const loadShrinkingPage = useCallback(
        async (params: PagedRequest) => {
            const { page, total } = await queryEmployees(params, shrinkingPool);
            params.signal?.throwIfAborted();

            setShrinkingItems(page);
            return total;
        },
        [shrinkingPool]
    );

    const { tableProps, selectedRows, clearSelection } = useComplexTable({
        totalCount: ALL_EMPLOYEES.length,
        pageSize: PAGE_SIZE,
        loadPage
    });

    const { tableProps: restoredTableProps } = useComplexTable({
        totalCount: RESTORED_MATCHES.length,
        pageSize: PAGE_SIZE,
        initialSearch: RESTORED_QUERY,
        loadPage: loadRestoredPage
    });

    const { tableProps: buttonTableProps } = useComplexTable({
        totalCount: ALL_EMPLOYEES.length,
        pageSize: PAGE_SIZE,
        loadPage: loadButtonPage
    });

    const { tableProps: shrinkingTableProps } = useComplexTable({
        totalCount: shrinkingPool.length,
        pageSize: PAGE_SIZE,
        loadPage: loadShrinkingPage
    });

    const requestedPoolRef = useRef(shrinkingPool);

    // The paging props of `tableProps` are optional: a table can stand without them
    const shrinkingPage = shrinkingTableProps.currentPage ?? 1;
    const shrinkReloadPage = shrinkingTableProps.onPageChange;

    // After records are removed the current page is requested again; a page that no longer exists is replaced by the hook
    useEffect(() => {
        if (requestedPoolRef.current === shrinkingPool) {
            return;
        }

        requestedPoolRef.current = shrinkingPool;

        if (shrinkReloadPage && shrinkingPage <= Math.ceil(shrinkingPool.length / PAGE_SIZE)) {
            shrinkReloadPage(shrinkingPage);
        }
    }, [shrinkReloadPage, shrinkingPage, shrinkingPool]);

    const [actionItems, setActionItems] = useState<Array<Employee>>(ACTION_POOL.slice(0, ACTION_PAGE_SIZE));
    const [lastAction, setLastAction] = useState("(none)");

    const loadActionPage = useCallback(async (params: PagedRequest) => {
        const { page, total } = await queryEmployees(params, ACTION_POOL);
        params.signal?.throwIfAborted();

        setActionItems(page);
        return total;
    }, []);

    const { tableProps: actionTableProps } = useComplexTable({
        totalCount: ACTION_POOL.length,
        pageSize: ACTION_PAGE_SIZE,
        loadPage: loadActionPage
    });

    return (
        <section className="section">
            <div className="container">
                <h1 className="title is-3">ComplexTable</h1>

                <LocalTables />

                <ResultAnnouncements />

                <div className="box">
                    <p className="subtitle is-5">Full-featured Table with Pagination, Search &amp; Sort</p>
                    <p className="help mb-3">
                        {ALL_EMPLOYEES.length} total employees. Selected:{" "}
                        <strong>{selectedRows.length > 0 ? selectedRows.join(", ") : "none"}</strong>
                        <br />A sortable heading is a real button: Tab to it and press Enter or Space. The selection is kept when the page,
                        the search or the sorting changes: select rows on several pages, then clear them from the bar over the table.
                    </p>

                    <ComplexTable
                        {...tableProps}
                        items={items}
                        headings={HEADINGS}
                        noItemsCaption="No employees found"
                        itemComponent={EmployeeRow}
                        searchConfig={{
                            searchPlaceholder: "Search by name, department, role...",
                            noItemsFoundBySearchCaption: "No employees match the search query"
                        }}
                        selectionBarConfig={{
                            type: "Button list",
                            selectedCountPlaceholder: (count) => `${count} selected`,
                            actions: [{ caption: "Clear the selection", onClick: clearSelection }]
                        }}
                        tableConfig={{
                            hoverable: true,
                            hasBorder: true,
                            fullWidth: true,
                            zebra: true,
                            headerCheckBoxConfig: { ariaLabel: "Select all employees" },
                            rowCheckBoxConfig: { ariaLabel: "Select the employee" }
                        }}
                    />
                </div>

                <div className="box">
                    <p className="subtitle is-5">Restored Search Query with Debounce</p>
                    <p className="help mb-3">
                        The search field starts with <code>searchProps.defaultValue</code> (<code>{RESTORED_QUERY}</code>), as if restored
                        from storage, the table is already filtered by it, and <code>initialSearch</code> of the hook holds the same query:
                        the hook knows that the search is active. Clear the field in one go (select all + Delete): after the{" "}
                        <code>debounceTime</code> ({SEARCH_DEBOUNCE_MS} ms) the table resets to all employees. Last query sent:{" "}
                        <strong>{lastQuery}</strong>
                    </p>

                    <ComplexTable
                        {...restoredTableProps}
                        items={restoredItems}
                        headings={HEADINGS}
                        noItemsCaption="No employees found"
                        itemComponent={EmployeeRow}
                        searchConfig={{
                            searchPlaceholder: "Search by name, department, role...",
                            noItemsFoundBySearchCaption: "No employees match the search query",
                            debounceTime: SEARCH_DEBOUNCE_MS,
                            searchProps: { defaultValue: RESTORED_QUERY, searchType: "byTyping" }
                        }}
                        tableConfig={{
                            hoverable: true,
                            hasBorder: true,
                            fullWidth: true,
                            zebra: true
                        }}
                    />
                </div>

                <div className="box">
                    <p className="subtitle is-5">Search by Button</p>
                    <p className="help mb-3">
                        Typing sends nothing, and every click on the button searches at once with the text in the field.
                        <code>debounceTime</code> is set to {SEARCH_DEBOUNCE_MS} ms here: it works with{" "}
                        <code>searchType: &quot;byTyping&quot;</code> only. Last query sent: <strong>{buttonQuery}</strong>, requests:{" "}
                        <strong>{buttonRequests}</strong>
                    </p>

                    <ComplexTable
                        {...buttonTableProps}
                        items={buttonItems}
                        headings={HEADINGS}
                        noItemsCaption="No employees found"
                        itemComponent={EmployeeRow}
                        searchConfig={{
                            searchPlaceholder: "Search by name, department, role...",
                            noItemsFoundBySearchCaption: "No employees match the search query",
                            debounceTime: SEARCH_DEBOUNCE_MS,
                            searchProps: { searchType: "byButton" }
                        }}
                        tableConfig={{
                            hoverable: true,
                            hasBorder: true,
                            fullWidth: true,
                            zebra: true
                        }}
                    />
                </div>

                {/* The current page stops existing when totalCount shrinks */}
                <div className="box">
                    <p className="subtitle is-5">Fewer Pages Than the Current One</p>
                    <p className="help mb-3">
                        {shrinkingPool.length} records. Go to the last page and remove the last {PAGE_SIZE} records: the current page no
                        longer exists, so the last existing one is loaded.
                    </p>
                    <div className="buttons mb-3">
                        <button
                            type="button"
                            className="button is-light"
                            disabled={shrinkingPool.length <= PAGE_SIZE}
                            onClick={() => setShrinkingPool((prev) => prev.slice(0, prev.length - PAGE_SIZE))}
                        >
                            Remove the last {PAGE_SIZE} records
                        </button>
                    </div>

                    <ComplexTable
                        {...shrinkingTableProps}
                        items={shrinkingItems}
                        headings={HEADINGS}
                        noItemsCaption="No employees found"
                        itemComponent={EmployeeRow}
                        tableConfig={{
                            hoverable: true,
                            hasBorder: true,
                            fullWidth: true,
                            zebra: true
                        }}
                    />
                </div>

                <div className="box">
                    <p className="subtitle is-5">Row Actions and Clickable Rows</p>
                    <p className="help mb-3">
                        Every action is a real button. Its accessible name is <code>ariaLabel</code>, or <code>title</code> without it. A
                        row with <code>onRowClick</code> is reached by Tab and activated by Enter / Space. The rows come from the default{" "}
                        <code>itemComponent</code>: a custom one receives <code>actions</code>, <code>rowActionsLabel</code>,{" "}
                        <code>onRowClick</code> and <code>selectionCell</code> in its props. Last activated: <strong>{lastAction}</strong>
                    </p>

                    <ComplexTable
                        {...actionTableProps}
                        items={actionItems}
                        headings={ACTION_HEADINGS}
                        noItemsCaption="No employees found"
                        onRowClick={(id) => setLastAction(`row #${id}`)}
                        rowActionsLabel="Employee actions"
                        actions={[
                            {
                                name: "pencil",
                                title: "Edit",
                                ariaLabel: "Edit the employee",
                                onClick: (id) => setLastAction(`edit #${id}`)
                            },
                            { name: "trash", title: "Delete", onClick: (id) => setLastAction(`delete #${id}`) }
                        ]}
                        tableConfig={{
                            hoverable: true,
                            hasBorder: true,
                            fullWidth: true
                        }}
                    />
                </div>
            </div>
        </section>
    );
};

export default ComplexTableExamples;
