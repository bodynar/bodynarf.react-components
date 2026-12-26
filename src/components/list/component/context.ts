import { createContext, useContext } from "react";

import type { ElementIcon, ElementSize } from "@bbr/types";

/** Internal context value shared between List and its sub-components */
export type ListContextValue = {
    /** Icon of the `List`; an item without its own icon uses it */
    icon: ElementIcon | undefined;

    /** Is the content of every item centered with its icon */
    center: boolean;

    /** Size of the `List`; the marker icon follows it */
    size: ElementSize | undefined;
};

/** React context instance for List internal state */
export const ListContext = createContext<ListContextValue | undefined>(undefined);

/**
 * Returns the nearest List context value.
 * Throws if called outside of a `<List />` tree.
 */
export const useListContext = (): ListContextValue => {
    const ctx = useContext(ListContext);

    if (ctx === undefined) {
        throw new Error("List sub-components must be used inside <List />");
    }

    return ctx;
};
