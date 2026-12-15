import { createContext } from "react";

/** What the sub-components of a collapsible card call. The same object on every render of the card */
export type CardCollapseApi = {
    /** Identifier of the header: it names the body region */
    headerId: string;

    /** Adds the identifier of a body section to the list the header controls */
    registerBody: (id: string) => void;

    /** Removes the identifier of a body section from the list the header controls */
    unregisterBody: (id: string) => void;
};

/** What the sub-components of a collapsible card render */
export type CardCollapseState = {
    /** Whether the body is expanded now */
    expanded: boolean;

    /** Identifiers of the body sections the header controls */
    bodyIds: string[];

    /** Collapses or expands the body */
    toggle: () => void;
};

/** API of the collapsible card. `null` inside a card without `collapsible` */
export const CardCollapseApiContext = createContext<CardCollapseApi | null>(null);

/** State of the collapsible card. Provided together with {@link CardCollapseApiContext} */
export const CardCollapseStateContext = createContext<CardCollapseState | null>(null);
