import type { TabItem } from "./types";

/**
 * The tab shown as active: the one with `activeId`, or the first one when the `id` is not set or names no tab of
 * `items` (the items arrived after the mount, or the active tab was removed)
 */
export const getActiveTab = (items: ReadonlyArray<TabItem>, activeId?: string): TabItem | undefined =>
    items.find(({ id }) => id === activeId) ?? items[0];
