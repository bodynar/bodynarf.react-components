import type { ReactNode } from "react";

import type { BaseElementProps } from "@bbr/types";

/** Shape of an item that can be reordered by {@link DndList}. Must have a stable unique `id`. */
export type DndListItem = {
    /** Unique identifier of the item (used as the drag key and for reorder math). */
    id: string | number;
};

/**
 * Drag-and-drop list props.
 *
 * Renders each item via a render prop and lets the user reorder them
 * using native HTML5 drag-and-drop (no external dependencies).
 *
 * @typeParam T Concrete item type — must extend {@link DndListItem}.
 */
export type DndListProps<T extends DndListItem> = BaseElementProps & {
    /** Ordered list of items to render and reorder. */
    items: T[];

    /**
     * When `true`, a drag handle icon is shown and a drag starts from the handle only:
     * the text of the item can be selected with the mouse. From the keyboard the whole item is lifted as before
     */
    withHandle?: boolean;

    /** Render prop: receives the item and its index in the current order, returns the content of the item. */
    children: (item: T, index: number) => ReactNode;

    /**
     * Reorder handler.
     * Receives the items in their new order: after an item is dropped or moved with the keyboard
     * (Space lifts the focused item, the arrows move it, Space drops it, Escape cancels the move)
     */
    onReorder: (items: T[]) => void;
};
