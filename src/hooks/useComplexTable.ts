import { useState, useCallback, useEffect, useRef } from "react";

import { isNotNullish } from "@bodynarf/utils";
import { SortColumn } from "@bbr/components/table";
import { ElementRef } from "./useElementRef";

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
     * When provided, replaces the default scroll-to-top behavior.
     */
    afterPageLoad?: () => void;
};

/** Result of the `useComplexTable` hook */
export type UseComplexTableResult = {
    /** Selected item identifiers */
    selectedRows: Array<string>;

    /** Props to spread onto `ComplexTable` */
    tableProps: {
        /** Reference to the table container for scroll management */
        containerRef: ElementRef<HTMLDivElement>;

        /** Total number of pages */
        pagesCount: number;

        /** Current page */
        currentPage: number;

        /** Whether an active search query is present */
        hasActiveSearch: boolean;

        /** Data loading flag */
        loading: boolean;

        /** Current sort column */
        currentSortColumn?: SortColumn;

        /** Page change handler */
        onPageChange: (page: number) => void;

        /** Search handler */
        onSearch: (query: string) => void;

        /** Sort change handler */
        onSortChange: (sortColumn?: SortColumn) => void;

        /** Selection change handler */
        onSelectionChange: (selectedIds: Array<string>) => void;
    };
};

/**
 * Hook for managing `ComplexTable` state with server-side pagination, search, sorting, and multi-selection.
 *
 * Assumes the first page of data is already loaded and passed to `ComplexTable` as `items`,
 * and the total number of items is known at initialization (`totalCount`).
 *
 * @example
 * ```tsx
 * const { tableProps, selectedIds } = useComplexTable({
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
}: UseComplexTableOptions): UseComplexTableResult {
    const [total, setTotal] = useState(totalCount);
    const [currentPage, setCurrentPage] = useState(1);
    const [loading, setLoading] = useState(false);
    const [search, setSearch] = useState<string | undefined>();
    const [sort, setSort] = useState<SortColumn | undefined>();
    const [selectedIds, setSelectedIds] = useState<Array<string>>([]);

    const tableContainerRef = useRef<HTMLDivElement>(null);
    const requestIdRef = useRef(0);

    const pagesCount = Math.ceil(total / pageSize);

    const searchRef = useRef(search);
    const sortRef = useRef(sort);
    const afterPageLoadRef = useRef(afterPageLoad);

    searchRef.current = search;
    sortRef.current = sort;
    afterPageLoadRef.current = afterPageLoad;

    const scrollToTop = useCallback(() => {
        tableContainerRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, []);

    const handleLoadPage = useCallback(async (page: number): Promise<void> => {
        const requestId = ++requestIdRef.current;
        setLoading(true);

        try {
            const newTotal = await loadPage({
                offset: (page - 1) * pageSize,
                limit: pageSize,
                search: searchRef.current,
                sortBy: sortRef.current?.columnName,
                sortOrder: sortRef.current ? (sortRef.current.ascending ? "asc" : "desc") : undefined,
            });

            if (requestId !== requestIdRef.current) {
                return;
            }

            const lastPage = Math.max(1, Math.ceil(newTotal / pageSize));

            if (page > lastPage) {
                return handleLoadPageRef.current(lastPage);
            }

            setTotal(newTotal);
            setCurrentPage(page);
            (afterPageLoadRef.current ?? scrollToTop)();
        } finally {
            if (requestId === requestIdRef.current) {
                setLoading(false);
            }
        }
    }, [loadPage, pageSize, scrollToTop]);

    const currentPageRef = useRef(currentPage);
    const pageSizeRef = useRef(pageSize);
    const handleLoadPageRef = useRef(handleLoadPage);

    currentPageRef.current = currentPage;
    pageSizeRef.current = pageSize;
    handleLoadPageRef.current = handleLoadPage;

    useEffect(() => {
        setTotal(totalCount);

        const lastPage = Math.max(1, Math.ceil(totalCount / pageSizeRef.current));

        if (currentPageRef.current > lastPage) {
            setCurrentPage(lastPage);
            handleLoadPageRef.current(lastPage);
        }
    }, [totalCount]);

    const onSearch = useCallback((query: string) => {
        const searchValue = query.length > 0 ? query : undefined;
        const requestId = ++requestIdRef.current;

        setSearch(searchValue);
        setLoading(true);

        loadPage({
            offset: 0,
            limit: pageSize,
            search: searchValue,
            sortBy: sortRef.current?.columnName,
            sortOrder: sortRef.current ? (sortRef.current.ascending ? "asc" : "desc") : undefined
        })
            .then(newTotal => {
                if (requestId !== requestIdRef.current) {
                    return;
                }

                setTotal(newTotal);
                setCurrentPage(1);
                (afterPageLoadRef.current ?? scrollToTop)();
            })
            .finally(() => {
                if (requestId === requestIdRef.current) {
                    setLoading(false);
                }
            });
    }, [loadPage, pageSize, scrollToTop]);

    const onSortChange = useCallback((sortColumn?: SortColumn) => {
        const requestId = ++requestIdRef.current;

        setSort(sortColumn);
        setLoading(true);

        loadPage({
            offset: 0,
            limit: pageSize,
            search: searchRef.current,
            sortBy: sortColumn?.columnName,
            sortOrder: sortColumn ? (sortColumn.ascending ? "asc" : "desc") : undefined
        })
            .then(newTotal => {
                if (requestId !== requestIdRef.current) {
                    return;
                }

                setTotal(newTotal);
                setCurrentPage(1);
                (afterPageLoadRef.current ?? scrollToTop)();
            })
            .finally(() => {
                if (requestId === requestIdRef.current) {
                    setLoading(false);
                }
            });
    }, [loadPage, pageSize, scrollToTop]);

    const onSelectionChange = useCallback((ids: Array<string>) => {
        setSelectedIds(ids);
    }, []);

    return {
        selectedRows: selectedIds,
        tableProps: {
            containerRef: tableContainerRef,
            pagesCount,
            currentPage,
            hasActiveSearch: isNotNullish(search),
            loading,
            onPageChange: handleLoadPage,
            onSearch,
            onSortChange,
            onSelectionChange,
            currentSortColumn: sort,
        },
    };
}
