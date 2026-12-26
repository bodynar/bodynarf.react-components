import { createContext, useContext } from "react";

import type { ActionFn } from "@bodynarf/utils";

/** Internal context value shared between SidePanel and its sub-components */
export type SidePanelContextValue = {
    /** `id` of the title text: the panel takes its accessible name from it */
    titleId: string;

    /** Accessible label of the close (×) button: the default for `SidePanel.Title` */
    closeLabel: string;

    /** Closes the panel */
    onClose: ActionFn;

    /**
     * Puts the title on record in the panel or takes it off: while the title is rendered, it names the panel
     * for screen readers
     */
    registerTitle: (isRegistered: boolean) => void;
};

/** React context instance for SidePanel internal state */
export const SidePanelContext = createContext<SidePanelContextValue | undefined>(undefined);

/**
 * Returns the nearest SidePanel context value.
 * Throws if called outside of a `<SidePanel />` tree.
 */
export const useSidePanelContext = (): SidePanelContextValue => {
    const ctx = useContext(SidePanelContext);

    if (ctx === undefined) {
        throw new Error("SidePanel sub-components must be used inside <SidePanel />");
    }

    return ctx;
};
