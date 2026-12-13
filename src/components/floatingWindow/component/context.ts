import { createContext, useContext } from "react";

import { ActionFn } from "@bodynarf/utils";

/** Internal context value shared between FloatingWindow and its sub-components */
export type FloatingWindowContextValue = {
    /** Close button click handler; `undefined` — the window has no close button */
    onClose: ActionFn | undefined;

    /** Accessible label for the close button */
    closeLabel: string;
};

/** React context instance for FloatingWindow internal state */
export const FloatingWindowContext = createContext<FloatingWindowContextValue | undefined>(undefined);

/**
 * Returns the nearest FloatingWindow context value.
 * Throws if called outside of a `<FloatingWindow />` tree.
 */
export const useFloatingWindowContext = (): FloatingWindowContextValue => {
    const ctx = useContext(FloatingWindowContext);

    if (ctx === undefined) {
        throw new Error("FloatingWindow sub-components must be used inside <FloatingWindow />");
    }

    return ctx;
};
