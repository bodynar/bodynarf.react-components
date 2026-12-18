import { type ComponentProps, useCallback, useEffect, useRef, useState } from "react";

import { isNotNullish } from "@bodynarf/utils";

// Types only: a value import would make the hooks and the components import each other
import type { ComplexTable, SortColumn } from "@bbr/components";

/** Default page size */
const DEFAULT_PAGE_SIZE = 30;

/** Paged request parameters */
export type PagedRequest = {
    /** Offset from the beginning of the list */
    offset: number;

    /** Maximum number of items */
    limit: number;

    /** Search query */
    search?: string;

    /** Column name to sort by */
    sortBy?: string;

    /** Sort order */
    sortOrder?: "asc" | "desc";
};

/** Options for the `useComplexTable` hook */
export type UseComplexTableOptions = {
    /**
     * Total number of available items (known at initialization).
     * When a new value leaves the current page out of range, the last existing page is loaded
     */
    totalCount: number;

    /** Number of items per page */
    pageSize?: number;

    /**
     * Function to load a page of items.
     * @returns Total number of available items. When it leaves the requested page out of range, the last existing page is loaded
     */
    loadPage: (params: PagedRequest) => Promise<number>;

    /**
     * Callback invoked after a page has successfully loaded (page change, search, or sort).
     * When provided, replaces the default scroll-to-top behavior
     */
    afterPageLoad?: () => void;

    /**
     * Handler of a failed `loadPage`. Receives the error the promise was rejected with.
     * A request superseded by a newer one is not reported
     */
    onError?: (error: unknown) => void;
};

/** Props of `ComplexTable` that the hook gives ready to spread onto the table */
type UseComplexTableProps = Pick<
    ComponentProps<typeof ComplexTable>,
    | "containerRef"
    | "pagesCount"
    | "currentPage"
    | "hasActiveSearch"
    | "loading"
    | "currentSortColumn"
    | "onPageChange"
    | "onSearch"
    | "onSortChange"
    | "onSelectionChange"
>;

/** Result of the `useComplexTable` hook */
export type UseComplexTableResult = {
    /** Selected item identifiers */
    selectedRows: Array<string>;

    /** Props to spread onto `ComplexTable` */
    tableProps: UseComplexTableProps;

    /**
     * Error of the last failed `loadPage`, `undefined` while none has failed and after a load has succeeded.
     * The page, the search and the sorting stay as they were before the failed request
     */
    error: unknown;
};

/** What the loaded page is filtered and ordered with */
type ComplexTableFilter = {
    /** Search query, `undefined` when there is none */
    search?: string;

    /** Current sort, `undefined` when there is none */
    sort?: SortColumn;
};

/**
 * Hook for managing `ComplexTable` state with server-side pagination, search, sorting, and multi-selection.
 *
 * Assumes the first page of data is already loaded and passed to `ComplexTable` as `items`,
 * and the total number of items is known at initialization (`totalCount`).
 *
 * @example
 * ```tsx
 * const { tableProps, selectedRows, error } = useComplexTable({
 *     totalCount: agents.totalCount,
 *     loadPage: async (params) => {
 *         const result = await api.getItems(params);
 *         dispatch(setItems(result.items));
 *         return result.total;
 *     },
 * });
 *
 * <ComplexTable
 *     {...tableProps}
 *     items={items}
 *     headings={headings}
 *     noItemsCaption="No records"
 * />
 * ```
 */
export function useComplexTable({
    loadPage,
    totalCount,
    pageSize = DEFAULT_PAGE_SIZE,
    afterPageLoad,
    onError
}: UseComplexTableOptions): UseComplexTableResult {
    const [total, setTotal] = useState(totalCount);
    const [seenTotalCount, setSeenTotalCount] = useState(totalCount);
    const [currentPage, setCurrentPage] = useState(1);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<unknown>();
    const [search, setSearch] = useState<string | undefined>();
    const [sort, setSort] = useState<SortColumn | undefined>();
    const [selectedIds, setSelectedIds] = useState<Array<string>>([]);
    // The page to load in place of the one that has fallen out of range, with the filter of that moment
    const [outOfRangePage, setOutOfRangePage] = useState<ComplexTableFilter & { page: number }>();

    const tableContainerRef = useRef<HTMLDivElement>(null);
    const requestIdRef = useRef(0);
    // The handlers read the current filter and callbacks through these refs: they keep the same identity in every render
    const filterRef = useRef<ComplexTableFilter>({ search, sort });
    const afterPageLoadRef = useRef(afterPageLoad);
    const onErrorRef = useRef(onError);

    const scrollToTop = useCallback(() => {
        tableContainerRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, []);

    /** Loads one page and applies what it has returned; a request superseded by a newer one is ignored */
    const load = useCallback(
        async (requestedPage: number, { search, sort }: ComplexTableFilter): Promise<void> => {
            const requestId = ++requestIdRef.current;

            setLoading(true);
            setError(undefined);

            try {
                let page = requestedPage;

                for (;;) {
                    const newTotal = await loadPage({
                        offset: (page - 1) * pageSize,
                        limit: pageSize,
                        search,
                        sortBy: sort?.columnName,
                        sortOrder: sort ? (sort.ascending ? "asc" : "desc") : undefined
                    });

                    if (requestId !== requestIdRef.current) {
                        return;
                    }

                    const lastPage = Math.max(1, Math.ceil(newTotal / pageSize));

                    if (page <= lastPage) {
                        setTotal(newTotal);
                        setCurrentPage(page);
                        (afterPageLoadRef.current ?? scrollToTop)();

                        return;
                    }

                    page = lastPage;
                }
            } catch (reason) {
                if (requestId !== requestIdRef.current) {
                    return;
                }

                setError(reason);
                onErrorRef.current?.(reason);
            } finally {
                if (requestId === requestIdRef.current) {
                    setLoading(false);
                }
            }
        },
        [loadPage, pageSize, scrollToTop]
    );

    const loadRef = useRef(load);

    // Runs after every render, so an event handler always sees the values of the latest one
    useEffect(() => {
        filterRef.current = { search, sort };
        afterPageLoadRef.current = afterPageLoad;
        onErrorRef.current = onError;
        loadRef.current = load;
    });

    useEffect(() => {
        if (isNotNullish(outOfRangePage)) {
            const { page, ...filter } = outOfRangePage;

            void loadRef.current(page, filter);
        }
    }, [outOfRangePage]);

    const onPageChange = useCallback((page: number): void => {
        void loadRef.current(page, filterRef.current);
    }, []);

    const onSearch = useCallback((query: string): void => {
        const searchValue = query.length > 0 ? query : undefined;

        setSearch(searchValue);
        void loadRef.current(1, { search: searchValue, sort: filterRef.current.sort });
    }, []);

    const onSortChange = useCallback((sortColumn?: SortColumn): void => {
        setSort(sortColumn);
        void loadRef.current(1, { search: filterRef.current.search, sort: sortColumn });
    }, []);

    const onSelectionChange = useCallback((ids: Array<string>) => {
        setSelectedIds(ids);
    }, []);

    // The owner has reported a new total: it replaces the one of the last loaded page,
    // and a page that has fallen out of range is replaced with the last existing one
    if (totalCount !== seenTotalCount) {
        setSeenTotalCount(totalCount);
        setTotal(totalCount);

        const lastPage = Math.max(1, Math.ceil(totalCount / pageSize));

        if (currentPage > lastPage) {
            setCurrentPage(lastPage);
            setOutOfRangePage({ page: lastPage, search, sort });
        }
    }

    const pagesCount = Math.ceil(total / pageSize);

    return {
        selectedRows: selectedIds,
        error,
        tableProps: {
            containerRef: tableContainerRef,
            pagesCount,
            currentPage,
            hasActiveSearch: isNotNullish(search),
            loading,
            onPageChange,
            onSearch,
            onSortChange,
            onSelectionChange,
            currentSortColumn: sort
        }
    };
}
