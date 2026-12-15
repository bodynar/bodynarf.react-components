import { FC, useCallback } from "react";

import { getClassName, isNotNullish, isNullOrEmpty } from "@bodynarf/utils";

import Icon from "@bbr/components/icon";

import { SortColumn, TableHeading } from "../../types";

/** Table heading cell component props */
export type TableHeaderProps = {
    /** Table heading item */
    item: TableHeading;

    /** Current sort column */
    sortColumn?: SortColumn;

    /**
     * Heading activation handler.
     * Receives the heading whose sort button was activated: by a click or by Enter / Space
     */
    onClick?: (column: TableHeading) => void;
};

/** `aria-sort` of the cell: the order of the sorted column, `none` for a sortable column that is not sorted */
const getAriaSort = (item: TableHeading, sortColumn?: SortColumn): "none" | "ascending" | "descending" | undefined => {
    if (!item.sortable) {
        return undefined;
    }

    if (isNotNullish(item.name) && sortColumn?.columnName === item.name) {
        return sortColumn.ascending
            ? "ascending"
            : "descending";
    }

    return "none";
};

/**
 * Table heading cell.
 * A sortable column is a real `<button>` inside the `<th>`, so it is reached by Tab
 * and activated by Enter / Space; the cell reports the order through `aria-sort`
 */
const TableHeader: FC<TableHeaderProps> = ({
    item, sortColumn, onClick
}) => {
    const { className, caption, name, sortable } = item;

    const isSorted = !!sortable && isNotNullish(name) && sortColumn?.columnName === name;

    const onHeaderClick = useCallback(
        () => {
            if (sortable && isNotNullish(onClick)) {
                onClick(item);
            }
        },
        [onClick, item, sortable]
    );

    const containerClassName = getClassName([
        className,
        sortable ? "is-clickable" : undefined,
    ]);

    return (
        <th
            aria-sort={getAriaSort(item, sortColumn)}
            className={isNullOrEmpty(containerClassName) ? undefined : containerClassName}
        >
            {sortable
                ? (
                    <button
                        type="button"
                        onClick={onHeaderClick}
                        className="bbr-table__sort-button"
                    >
                        <span>
                            {caption}
                        </span>
                        {isSorted ? (
                            <span
                                aria-hidden="true"
                                className="bbr-table__sort-icon"
                            >
                                <Icon
                                    className="ml-1"
                                    name={`sort-alpha-down${sortColumn?.ascending ? "" : "-alt"}`}
                                />
                            </span>
                        ) : null}
                    </button>
                )
                : (
                    <span>
                        {caption}
                    </span>
                )}
        </th>
    );
};

export default TableHeader;
