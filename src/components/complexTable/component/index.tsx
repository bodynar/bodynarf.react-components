/* eslint-disable custom/functional-component-definition */ // Rule disabled: Generic component required
import { FC, ReactElement, useCallback, useEffect, useMemo, useRef } from "react";

import { getClassName, isNotNullish, isNullish, isNullOrEmpty } from "@bodynarf/utils";
import { Paginator, SortColumn, Spinner, Table, TableHeading } from "@bbr/components";
import { ElementColor, ElementSize } from "@bbr/types";

import "../../../styles/tokens.scss";
import "./style.scss";

import { ComplexTableItem, ComplexTableItemProps, ComplexTableProps } from "../types";
import EmptyComplexTable from "../components/emptyTable";
import ComplexTableItemDefaultComponent from "../components/tableItem";
import ComplexTableToolbar from "../components/toolbar";
import SelectionBar from "../components/selectionBar";

/** Heading for the actions column. `bbr-complex-table__actions-column` is a styling hook for the application: the library sets no rule for it */
const ACTIONS_HEADING: TableHeading = {
    caption: "",
    sortable: false,
    className: "bbr-complex-table__actions-column",
};

/* Complex table with pagination and filtering */
const ComplexTable = <TItem extends ComplexTableItem & Record<string, unknown>>({
    headings, className, currentSortColumn,
    items,
    noItemsCaption,
    tableConfig, paginatorConfig, searchConfig, selectionBarConfig,
    onRowClick,

    selectedRows,
    onPageChange, onSearch, onSortChange, onSelectionChange,

    actions,
    rowActionsLabel = "Row actions",
    itemComponent = ComplexTableItemDefaultComponent as unknown as FC<ComplexTableItemProps<TItem>>,
    pagesCount, currentPage,
    loading = false,
    hasActiveSearch = false,
    containerRef, tableRef,
    afterPageLoad,
}: ComplexTableProps<TItem>): ReactElement | null => {
    const headingColumns = useMemo(() => {
        let result = headings;

        if (isNotNullish(actions) && actions.length > 0) {
            result = [...result, ACTIONS_HEADING];
        }

        return result;
    }, [headings, actions]);

    const hasMultiSelection = useMemo(() => isNotNullish(selectionBarConfig), [selectionBarConfig]);

    const handleHeaderClick = useCallback((heading: TableHeading) => {
        if (!heading.sortable || isNullOrEmpty(heading.name)) {
            return;
        }

        let next: SortColumn | undefined;

        if (isNullish(currentSortColumn) || currentSortColumn.columnName !== heading.name) {
            next = { columnName: heading.name!, ascending: true };
        } else if (currentSortColumn.ascending) {
            next = { columnName: heading.name!, ascending: false };
        } else {
            next = undefined;
        }

        onSortChange?.(next);
    }, [currentSortColumn, onSortChange]);

    const prevLoadingRef = useRef(loading);

    useEffect(() => {
        const wasLoading = prevLoadingRef.current;
        prevLoadingRef.current = loading;

        if (wasLoading && !loading) {
            afterPageLoad?.();
        }
    }, [loading, afterPageLoad]);

    // The `--with-search` and `--with-toolbar` modifiers are styling hooks for the application:
    // the library sets no rule for them
    const wrapperClassName = getClassName([
        "bbr-complex-table__wrapper",
        isNotNullish(onSearch) ? "bbr-complex-table__wrapper--with-search" : undefined,
        isNotNullish(selectionBarConfig) || isNotNullish(searchConfig) ? "bbr-complex-table__wrapper--with-toolbar" : undefined,
        className,
    ]);

    if (items.length === 0) {
        return (
            <div className={wrapperClassName}>
                <ComplexTableToolbar
                    loading={loading}
                    onSearch={onSearch}
                    disabled={!hasActiveSearch}
                    searchConfig={searchConfig}
                />

                <EmptyComplexTable
                    headings={headingColumns}
                    tableConfig={tableConfig}
                    searchConfig={searchConfig}
                    noItemsCaption={noItemsCaption}
                    hasActiveSearch={hasActiveSearch}
                />
            </div>
        );
    }

    return (
        <div
            ref={containerRef}
            className={wrapperClassName}
        >
            <ComplexTableToolbar
                loading={loading}
                onSearch={onSearch}
                searchConfig={searchConfig}
            />

            <SelectionBar
                loading={loading}
                selectedRows={selectedRows}
                selectionBarConfig={selectionBarConfig}
            />

            <Table
                {...tableConfig}

                fullWidth
                ref={tableRef}
                className={className}
                headings={headingColumns}
                selectedRows={selectedRows}
                selectable={hasMultiSelection}
                onHeaderClick={handleHeaderClick}
                currentSortColumn={currentSortColumn}
                onSelectedRowsChange={onSelectionChange}
            >
                {items.map(item => {
                    const Item = itemComponent;

                    return (
                        <Item
                            key={item.id}

                            item={item}
                            actions={actions}
                            headings={headings}
                            onRowClick={onRowClick}
                            rowActionsLabel={rowActionsLabel}
                        />
                    );
                })}
            </Table>

            {pagesCount > 1
                ? (
                    <Paginator
                        {...paginatorConfig}

                        count={pagesCount}
                        currentPage={currentPage}
                        onPageChange={onPageChange}
                    />
                )
                : null
            }

            <Spinner
                overlay
                visible={loading}

                zIndex={5}
                size={ElementSize.Large}
                style={ElementColor.Link}
            />

        </div>
    );
};

export default ComplexTable;
