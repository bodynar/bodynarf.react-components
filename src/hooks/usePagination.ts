import { type DependencyList, useCallback, useMemo, useState } from "react";

import { useUpdateEffect } from "./useUpdateEffect";

/** Paginator hook state */
export interface PaginationState {
    /** Number of current page */
    currentPage: number;

    /** Amount of pages */
    pagesCount: number;

    /** Handler of page change */
    onPageChange: (page: number) => void;
}

/** Default page size */
const defaultPageSize: number = 30;

const clampPage = (page: number, count: number): number =>
    Number.isSafeInteger(page) ? Math.min(Math.max(1, count), Math.max(1, page)) : 1;

/**
 * Hook to pagination state, return hooked values and handler for pagination
 * When the data becomes shorter, the page that has become out of range is replaced with the last existing one
 * @template T - Type of the list items
 * @param length Pagination items count
 * @param size Page size. Default is 30
 * @param initPage Initial page. Default is 1
 * @param dependencies List of dependencies. On any dependency update current page will be set to 1
 * @returns Pair of hook-stored state and handler for slicing current page items
 * @example
 * const [{ currentPage, pagesCount, onPageChange }, paginate] = usePagination<string>(items.length, 10);
 */
export const usePagination = <T = unknown>(
    length: number,
    size: number = defaultPageSize,
    initPage: number = 1,
    dependencies: DependencyList = []
): [PaginationState, (data: Array<T>) => Array<T>] => {
    const pageSize = Number.isSafeInteger(size) && size > 0 ? size : defaultPageSize;
    const count = Number.isSafeInteger(length) && length > 0 ? Math.ceil(length / pageSize) : 0;
    const [currentPage, setCurrentPage] = useState(() => clampPage(initPage, count));
    const onChange = useCallback((page: number) => setCurrentPage(clampPage(page, count)), [count]);

    const paginate = useCallback(
        (data: Array<T>): Array<T> => {
            const limit = pageSize;
            const offset = (currentPage - 1) * pageSize;

            return data.slice(offset, offset + limit);
        },
        [pageSize, currentPage]
    );

    const state = useMemo(
        () => ({
            currentPage: currentPage,
            pagesCount: count,
            onPageChange: onChange
        }),
        [currentPage, count, onChange]
    );

    useUpdateEffect(() => {
        setCurrentPage(1);
    }, dependencies);

    // The data has become shorter: the page that has fallen out of range is replaced with the last existing one
    if (currentPage > Math.max(1, count)) {
        setCurrentPage(Math.max(1, count));
    }

    return [state, paginate];
};
