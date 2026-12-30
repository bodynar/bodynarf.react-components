import React from "react";
import { createRoot } from "react-dom/client";
import "@fontsource/inter/latin-400.css";
import "@fontsource/inter/latin-600.css";
import "@fontsource/inter/latin-700.css";
import "bootstrap-icons/font/bootstrap-icons.css";

async function loadBulma(version) {
    if (version === "1.0.4") {
        await import("bulma-modern/css/bulma.css");
    } else if (version === "0.9.4") {
        await import("bulma/css/bulma.css");
    } else {
        const received = version === null ? "missing" : JSON.stringify(version);
        throw new Error(`Expected a supported Bulma version, received ${received}`);
    }
}

async function renderRegistry() {
    const root = document.querySelector("main");
    if (!root) throw new Error("Missing registry mount point");
    const query = new URLSearchParams(location.search);
    const bulma = query.get("bulma");
    const bulmaLast = query.get("case") === "dropdown" && query.get("bulmaLast") === "1";
    if (!bulmaLast) await loadBulma(bulma);

    const {
        Alert,
        Button,
        ButtonStyle,
        Checkbox,
        ComplexTable,
        DataList,
        Dropdown,
        ElementColor,
        Group,
        Icon,
        Search,
        Spinner,
        Stat,
        Table,
        Tag
    } = await import("@bodynarf/react.components");

    if (bulmaLast) await loadBulma(bulma);
    root.dataset.bulma = bulma;

    if (query.get("case") === "dropdown") {
        const items = ["Published", "Archived"].map((value) => ({ id: value, value, displayValue: value }));
        createRoot(root).render(
            <>
                <Dropdown items={items} label={{ caption: "Status" }} placeholder="Any status" />
                <Dropdown items={items} label={{ caption: "Locked" }} placeholder="Locked status" disabled />
            </>
        );
        return;
    }

    if (query.get("case") === "courses") {
        const { default: CourseRegistry } = await import("./registry-example/index.tsx");
        createRoot(root).render(<CourseRegistry />);
        return;
    }

    if (query.get("case") === "tables") {
        const { default: LocalTables } = await import("./table-example/index.tsx");
        createRoot(root).render(<LocalTables />);
        return;
    }

    if (query.get("case") === "filters") {
        const { default: LocalFilters } = await import("./filters-example/index.tsx");
        createRoot(root).render(<LocalFilters />);
        return;
    }

    if (query.get("case") === "summary") {
        const { default: LocalSummaries } = await import("./summary-example/index.tsx");
        createRoot(root).render(<LocalSummaries />);
        return;
    }

    if (query.get("case") === "themes") {
        const { default: LocalButtons } = await import("./button-example/index.tsx");
        createRoot(root).render(
            <>
                <LocalButtons />
                <input id="outside" aria-label="Outside field" />
                <dialog>Outside dialog</dialog>
            </>
        );
        return;
    }

    const headings = [{ name: "name", caption: "Course", sortable: true }];
    const items = [
        { id: "1", name: "Interface design" },
        { id: "2", name: "Introduction to accessible forms and keyboard navigation" }
    ];
    const options = ["Draft", "Published", "Archived", "OneLongUninterruptedLabelThatNeedsToWrapAtTheViewportEdge"].map((value) => ({
        id: value,
        value,
        displayValue: value
    }));
    const noop = () => {};
    const variant = query.get("case");
    const compact = variant === "compact";
    const selection = { type: "Button list", selectedCountPlaceholder: (count) => count + " selected", actions: [{ caption: "Review" }] };

    function Registry() {
        return (
            <>
                <style>{`
                html, body, button, input, select { font-family: Inter, sans-serif; }
                main { display: grid; grid-template-columns: minmax(0, 1fr); gap: 16px; padding: 12px; }
                .reference-row { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; }
            `}</style>
                <div className="reference-row">
                    <Button caption="Create" style={ButtonStyle.Primary} />
                    <Button caption="Save" style={ButtonStyle.Dark} />
                    <Button caption="Wait" isLoading />
                    <Button caption="Cancel" disabled />
                    <input aria-label="Outside field" placeholder="Outside field" />
                </div>
                <Search searchType="byTyping" caption="Find courses" defaultValue="Design" onSearch={noop} clearable />
                <div className="reference-row">
                    <Dropdown items={options} placeholder="Status" compact />
                    <Checkbox label={{ caption: "All" }} indeterminate />
                    <Tag content="Draft" style={ElementColor.Warning} />
                    <Icon name="book" />
                </div>
                <Group wrap="wrap">
                    <Stat label="All courses" value={16} />
                    <Stat label="Published" value={9} />
                </Group>
                <DataList>
                    <DataList.Item>
                        <DataList.Label>Format</DataList.Label>
                        <DataList.Value>Workshop</DataList.Value>
                    </DataList.Item>
                </DataList>
                <Table headings={headings} narrow={compact}>
                    <tr>
                        <td>Interface design</td>
                    </tr>
                </Table>
                <ComplexTable
                    items={items}
                    headings={headings}
                    noItemsCaption="No courses"
                    pagesCount={2}
                    currentPage={1}
                    onPageChange={noop}
                    onSortChange={noop}
                    tableConfig={{ narrow: compact, hoverable: true }}
                    selectedRows={variant === "selected" ? ["1"] : []}
                    onSelectionChange={noop}
                    selectionBarConfig={selection}
                />
                <Alert header="No connection">Try again later.</Alert>
                <Spinner />
            </>
        );
    }

    createRoot(root).render(<Registry />);
}
renderRegistry().catch((error) => {
    console.error(error);
    const target = document.querySelector("main") ?? document.body;
    target.textContent = "Registry setup failed: " + error.message;
});
