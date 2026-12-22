import { type ComponentProps, useCallback, useEffect, useRef, useState } from "react";

import { isNotNullish } from "@bodynarf/utils";

// Types only: a value import would make the hooks and the components import each other
import type { ComplexTable, SortColumn } from "@bbr/components";

/** Default page size */
const DEFAULT_PAGE_SIZE = 30;

/** At most one extra request if the requested page disappeared. */
const MAX_PAGE_CORRECTIONS = 1;

const validTotal = (count: number): boolean => Number.isSafeInteger(count) && count >= 0;

const validPage = (page: number): boolean => Number.isSafeInteger(page) && page > 0;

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

    /**
     * Signal of the request. It is aborted when a newer request replaces this one or when the owner of the hook unmounts.
     * Pass it to the request so that the superseded one stops before it writes its items
     */
    signal?: AbortSignal;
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
     * Search query that is already applied to the first loaded page, as if restored from the storage.
     * The table starts with an active search: the next request for a page or a sort keeps the query,
     * and the empty state says that nothing is found by the search.
     * Pass the same value as `searchConfig.searchProps.defaultValue` of the table, so that the field shows it
     */
    initialSearch?: string;

    /**
     * Function to load a page of items.
     * `params.signal` is aborted when the request is superseded by a newer one: pass it to the request.
     * Check it again immediately before writing rows, including when the transport ignores cancellation.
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
    | "selectedRows"
    | "onSelectionChange"
>;

/** Result of the `useComplexTable` hook */
export type UseComplexTableResult = {
    /**
     * Selected item identifiers.
     * The selection is kept when the page, the search or the sorting changes, so items of several pages can be selected at once
     */
    selectedRows: Array<string>;

    /** Props to spread onto `ComplexTable` */
    tableProps: UseComplexTableProps;

    /**
     * Error of the last failed `loadPage`, `undefined` while none has failed and after a load has succeeded.
     * The page, the search and the sorting stay as they were before the failed request
     */
    error: unknown;

    /** Deselects every item, the selected ones of the other pages included */
    clearSelection: () => void;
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
 * const { tableProps, selectedRows, clearSelection, error } = useComplexTable({
 *     totalCount: agents.totalCount,
 *     loadPage: async (params) => {
 *         // `params.signal` is aborted when a newer request replaces this one
 *         const result = await api.getItems(params);
 *         params.signal?.throwIfAborted();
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
    initialSearch,
    afterPageLoad,
    onError
}: UseComplexTableOptions): UseComplexTableResult {
    const [total, setTotal] = useState(totalCount);
    const [seenTotalCount, setSeenTotalCount] = useState(totalCount);
    const [seenPageSize, setSeenPageSize] = useState(pageSize);
    const [currentPage, setCurrentPage] = useState(1);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<unknown>();
    const [search, setSearch] = useState<string | undefined>(initialSearch);
    const [sort, setSort] = useState<SortColumn | undefined>();
    const [selectedIds, setSelectedIds] = useState<Array<string>>([]);
    // The page to load in place of the one that has fallen out of range, with the filter of that moment
    const [outOfRangePage, setOutOfRangePage] = useState<ComplexTableFilter & { page: number }>();

    const tableContainerRef = useRef<HTMLDivElement>(null);
    const requestIdRef = useRef(0);
    const abortControllerRef = useRef<AbortController>(undefined);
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

            // The hook cannot undo the items written by `loadPage` itself, so the superseded request is cancelled:
            // its handler stops at the aborted signal before it writes anything
            abortControllerRef.current?.abort();

            const abortController = new AbortController();

            abortControllerRef.current = abortController;

            setLoading(true);
            setError(undefined);

            try {
                let page = requestedPage;

                if (!validTotal(totalCount) || !validPage(pageSize)) {
                    throw new RangeError("Expected a non-negative integer totalCount and a positive integer pageSize.");
                }

                for (let correction = 0; correction <= MAX_PAGE_CORRECTIONS; correction++) {
                    const offset = (page - 1) * pageSize;

                    if (!validPage(page) || !Number.isSafeInteger(offset)) {
                        throw new RangeError("Expected a positive integer page with a safe offset.");
                    }

                    const newTotal = await loadPage({
                        offset,
                        limit: pageSize,
                        search,
                        sortBy: sort?.columnName,
                        sortOrder: sort ? (sort.ascending ? "asc" : "desc") : undefined,
                        signal: abortController.signal
                    });

                    if (abortController.signal.aborted || requestId !== requestIdRef.current) {
                        return;
                    }

                    if (!validTotal(newTotal)) {
                        throw new RangeError("loadPage must return a non-negative safe integer total.");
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

                throw new RangeError("The last page changed again during the corrective request.");
            } catch (reason) {
                if (abortController.signal.aborted || requestId !== requestIdRef.current) {
                    return;
                }

                setError(reason);
                onErrorRef.current?.(reason);
            } finally {
                if (!abortController.signal.aborted && requestId === requestIdRef.current) {
                    setLoading(false);
                }
            }
        },
        [loadPage, pageSize, scrollToTop, totalCount]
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

    // A request that is in flight at the unmount is cancelled
    useEffect(() => {
        const controllerRef = abortControllerRef;

        return () => controllerRef.current?.abort();
    }, []);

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

    const clearSelection = useCallback((): void => {
        setSelectedIds([]);
    }, []);

    // Clamp the page for a change in either input, preserving a total received from loadPage.
    const totalChanged = !Object.is(totalCount, seenTotalCount);
    const sizeChanged = !Object.is(pageSize, seenPageSize);
    const effectiveTotal = totalChanged ? totalCount : total;
    const validOptions = validPage(pageSize) && validTotal(effectiveTotal);
    const pagesCount = validOptions ? Math.ceil(effectiveTotal / pageSize) : 0;

    if (totalChanged || sizeChanged) {
        setSeenTotalCount(totalCount);
        setSeenPageSize(pageSize);
        setTotal(effectiveTotal);

        if (validOptions) {
            const page = Math.min(currentPage, Math.max(1, pagesCount));

            if (sizeChanged || currentPage !== page) {
                setCurrentPage(page);
                setOutOfRangePage({ page, search, sort });
            }
        }
    }

    return {
        selectedRows: selectedIds,
        clearSelection,
        error,
        tableProps: {
            selectedRows: selectedIds,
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
