/**
 * Key of a button of the group: `id`, then the text of the button (`title`, `caption`), then the position.
 * Set `id` when the items change and a button must keep its state through the re-renders
 */
export const getItemKey = (item: { id?: string; title?: string; caption?: string }, index: number): string | number =>
    item.id ?? item.title ?? item.caption ?? index;
