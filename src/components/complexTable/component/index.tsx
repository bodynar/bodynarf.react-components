/* eslint-disable custom/functional-component-definition */ // Rule disabled: Generic component required
import { type FC, type ReactElement, useCallback, useEffect, useMemo, useRef } from "react";

import { getClassName, isNotNullish, isNullish, isNullOrEmpty } from "@bodynarf/utils";
import Paginator from "@bbr/components/paginator";
import Table from "@bbr/components/table";
import type { SortColumn, TableHeading } from "@bbr/components/table";
import Spinner from "@bbr/components/spinner";
import { ElementColor, ElementSize } from "@bbr/types";

import "../../../styles/tokens.scss";
import "./style.scss";

import type { ComplexTableItem, ComplexTableItemProps, ComplexTableProps } from "../types";
import EmptyComplexTable from "../components/emptyTable";
import ComplexTableItemDefaultComponent from "../components/tableItem";
import ComplexTableToolbar from "../components/toolbar";
import SelectionBar from "../components/selectionBar";

// Give assistive technology time to observe the empty live region before inserting an identical message.
const ANNOUNCEMENT_DELAY_MS = 100;

/** Heading for the actions column. `bbr-complex-table__actions-column` is a styling hook for the application: the library sets no rule for it */
const ACTIONS_HEADING: TableHeading = {
    caption: "",
    sortable: false,
    className: "bbr-complex-table__actions-column"
};

/* Complex table with pagination and filtering */
const ComplexTable = <TItem extends ComplexTableItem & Record<string, unknown>>({
    headings,
    className,
    currentSortColumn,
    items,
    noItemsCaption,
    tableConfig,
    paginatorConfig,
    searchConfig,
    selectionBarConfig,
    onRowClick,

    selectedRows,
    onPageChange,
    onSearch,
    onSortChange,
    onSelectionChange,

    actions,
    rowActionsLabel = "Row actions",
    itemComponent = ComplexTableItemDefaultComponent as unknown as FC<ComplexTableItemProps<TItem>>,
    pagesCount,
    currentPage,
    loading = false,
    resultAnnouncement,
    hasActiveSearch = false,
    containerRef,
    tableRef,
    afterPageLoad
}: ComplexTableProps<TItem>): ReactElement | null => {
    const resultKey = resultAnnouncement?.key;
    const resultText = resultAnnouncement?.text;

    const regionRef = useRef<HTMLSpanElement>(null);
    const lastResult = useRef<string | number | undefined>(undefined);
    const headingColumns = useMemo(() => {
        let result = headings;

        if (isNotNullish(actions) && actions.length > 0) {
            result = [...result, ACTIONS_HEADING];
        }

        return result;
    }, [headings, actions]);

    const hasMultiSelection = useMemo(() => isNotNullish(selectionBarConfig), [selectionBarConfig]);

    const handleHeaderClick = useCallback(
        (heading: TableHeading) => {
            if (!heading.sortable || isNullOrEmpty(heading.name)) {
                return;
            }

            tableConfig?.onHeaderClick?.(heading);

            let next: SortColumn | undefined;

            if (isNullish(currentSortColumn) || currentSortColumn.columnName !== heading.name) {
                next = { columnName: heading.name!, ascending: true };
            } else if (currentSortColumn.ascending) {
                next = { columnName: heading.name!, ascending: false };
            } else {
                next = undefined;
            }

            onSortChange?.(next);
        },
        [currentSortColumn, onSortChange, tableConfig]
    );

    const prevLoadingRef = useRef(loading);

    useEffect(() => {
        const wasLoading = prevLoadingRef.current;
        prevLoadingRef.current = loading;

        if (wasLoading && !loading) {
            afterPageLoad?.();
        }
    }, [loading, afterPageLoad]);

    useEffect(() => {
        const region = regionRef.current;

        if (isNullish(region) || loading || isNullish(resultKey) || Object.is(resultKey, lastResult.current)) {
            return;
        }

        // React owns the empty region. Separate the two DOM mutations so repeated text is announced again.
        region.textContent = "";
        if (isNullish(resultText) || resultText.trim() === "") {
            return;
        }

        const timer = window.setTimeout(() => {
            if (regionRef.current === region) {
                region.textContent = resultText;
                lastResult.current = resultKey;
            }
        }, ANNOUNCEMENT_DELAY_MS);

        return () => window.clearTimeout(timer);
    }, [loading, resultKey, resultText]);

    const resultRegion = isNotNullish(resultAnnouncement) ? (
        <span ref={regionRef} className="is-sr-only" aria-live="polite" aria-atomic="true" />
    ) : null;

    // The `--with-search` and `--with-toolbar` modifiers are styling hooks for the application:
    // the library sets no rule for them
    const tableClassName = getClassName([tableConfig?.className, className]);

    const wrapperClassName = getClassName([
        "bbr-complex-table__wrapper",
        isNotNullish(onSearch) ? "bbr-complex-table__wrapper--with-search" : undefined,
        isNotNullish(selectionBarConfig) || isNotNullish(searchConfig) ? "bbr-complex-table__wrapper--with-toolbar" : undefined,
        className
    ]);

    // The paginator has nothing to call without the handler: it is not rendered then
    const paginator =
        isNotNullish(pagesCount) && pagesCount > 1 && isNotNullish(onPageChange) ? (
            <Paginator
                {...paginatorConfig}

                count={pagesCount}
                onPageChange={onPageChange}
                currentPage={currentPage ?? 1}
            />
        ) : null;

    const spinner = (
        <Spinner
            overlay
            visible={loading}

            zIndex={5}
            size={ElementSize.Large}
            style={ElementColor.Link}
        />
    );

    if (items.length === 0) {
        return (
            <div ref={containerRef} className={wrapperClassName}>
                {resultRegion}
                {/* While a page is loading the empty table can be searched already: the items on the way may answer another query */}
                <ComplexTableToolbar
                    loading={loading}
                    onSearch={onSearch}
                    searchConfig={searchConfig}
                    disabled={!hasActiveSearch && !loading}
                />

                <EmptyComplexTable
                    headings={headingColumns}
                    tableConfig={tableConfig}
                    searchConfig={searchConfig}
                    noItemsCaption={noItemsCaption}
                    hasActiveSearch={hasActiveSearch}
                />

                {spinner}
            </div>
        );
    }

    return (
        <div ref={containerRef} className={wrapperClassName}>
            {resultRegion}
            <ComplexTableToolbar loading={loading} onSearch={onSearch} searchConfig={searchConfig} />

            <SelectionBar loading={loading} selectedRows={selectedRows} selectionBarConfig={selectionBarConfig} />

            <Table
                {...tableConfig}

                ref={tableRef}
                headings={headingColumns}
                className={tableClassName}
                selectedRows={selectedRows}
                selectable={hasMultiSelection}
                onHeaderClick={handleHeaderClick}
                currentSortColumn={currentSortColumn}
                onSelectedRowsChange={onSelectionChange}
                fullWidth={tableConfig?.fullWidth ?? true}
            >
                {items.map((item) => {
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

            {paginator}

            {spinner}
        </div>
    );
};

// TODO: `afterPageLoad` of the component and the option of `useComplexTable` do not replace each other: when both are given,
// every loaded page scrolls to the table and runs the callback of the owner. Left as is by the decision of the owner

export default ComplexTable;
