/**
 * Get the window of page numbers around the current one.
 * Near the first or the last page the window slides to keep `2 × size + 1` numbers, when there are that many pages
 * @param page Current page number
 * @param count Total amount of pages
 * @param size Amount of pages to show from each side of the current page
 * @returns Array of page numbers to display
 */
export const generatePageNumbers = (page: number, count: number, size: number): Array<number> => {
    if (page <= 0 || count <= 0 || page > count || size < 0) {
        return [];
    }

    const windowSize = Math.min(count, 2 * size + 1);
    const start = Math.max(1, Math.min(page - size, count - windowSize + 1));

    return Array.from({ length: windowSize }, (_, index) => start + index);
};
