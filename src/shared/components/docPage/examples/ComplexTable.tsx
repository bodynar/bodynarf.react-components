import { useState } from "react";
import { ComplexTable, type SortColumn } from "@bodynarf/react.components";
import type { DemoProps } from "../configs";

const Example = ({ values, report }: DemoProps) => {
    const [page, setPage] = useState(1);
    const [sort, setSort] = useState<SortColumn>();
    const names =
        values.items === "People"
            ? ["Ada", "Bob", "Eve", "Dan"]
            : values.items === "Cities"
              ? ["London", "Paris", "Rome"]
              : [];
    if (sort) names.sort((a, b) => a.localeCompare(b) * (sort.ascending ? 1 : -1));
    const size = Number(values.pageSize);
    return (
        <ComplexTable
            items={names.slice((page - 1) * size, page * size).map((name) => ({ id: name, name }))}
            headings={[{ name: "name", caption: "Name", sortable: true }]}
            currentSortColumn={sort}
            onSortChange={(next) => {
                setSort(next);
                report("onSortChange", next);
            }}
            pagesCount={Math.ceil(names.length / size)}
            currentPage={page}
            onPageChange={(next) => {
                setPage(next);
                report("onPageChange", next);
            }}
            noItemsCaption={String(values.noItemsCaption)}
            loading={Boolean(values.loading)}
        />
    );
};
export default Example;
