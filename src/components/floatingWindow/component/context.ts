import { createContext, useContext } from "react";

import type { ActionFn } from "@bodynarf/utils";

/** Slots of the window that change what the window renders by itself */
export type FloatingWindowSlot =
    /** Replaces the default header */
    | "header"
    /** Keeps the rest of the content unwrapped */
    | "body";

/** Internal context value shared between FloatingWindow and its sub-components */
export type FloatingWindowContextValue = {
    /** Accessible label for the close button */
    closeLabel: string;

    /** Close button click handler; `undefined` — the window has no close button */
    onClose: ActionFn | undefined;

    /**
     * Tells the window that the slot is rendered inside it, even when it is nested into other elements:
     * the header replaces the default one, the body keeps the rest of the content unwrapped
     */
    registerSlot: (slot: FloatingWindowSlot, isRegistered: boolean) => void;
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
