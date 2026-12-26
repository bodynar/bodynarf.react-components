import type { ReactNode } from "react";

import type { BaseElementProps, ClickableElement } from "@bbr/types";

/**
 * Card container props.
 * With `collapsible` the `Card.Header` of the card collapses and expands its `Card.Body`
 */
export type CardProps = BaseElementProps & {
    /** Card content (Card.Header, Card.Body, Card.Footer) */
    children: ReactNode;

    /**
     * Makes `Card.Header` the toggle of the body: a click, Enter or Space on the header collapses
     * and expands `Card.Body`. A control inside the header (a button, a link) keeps its click to itself.
     * While collapsed the body is hidden and `inert`, so Tab skips it. `Card.Footer` is not affected
     * @default false
     */
    collapsible?: boolean;

    /**
     * Expanded state of the body, controlled mode.
     * Works only with `collapsible`: in this mode the parent stores the value and updates the prop
     * in `onExpandedChange`
     */
    expanded?: boolean;

    /**
     * Initial expanded state of the body, uncontrolled mode.
     * Works only with `collapsible` and without `expanded`
     * @default false
     */
    defaultExpanded?: boolean;

    /**
     * Called with the new expanded state of the body after the user toggles it from the header.
     * Works only with `collapsible`. Not called on mount
     */
    onExpandedChange?: (expanded: boolean) => void;
};

/**
 * Card.Header sub-component props.
 * In a collapsible card the header is the toggle of the body; a header with `onClick` is operable
 * from the keyboard either way
 */
export type CardHeaderProps = BaseElementProps &
    ClickableElement & {
        /** Header content */
        children: ReactNode;
    };

/**
 * Card.Body sub-component props.
 * In a collapsible card the body is the region the header names and controls
 */
export type CardBodyProps = BaseElementProps & {
    /** Body content */
    children: ReactNode;
};

/** Card.Footer sub-component props */
export type CardFooterProps = BaseElementProps & {
    /** Footer content */
    children: ReactNode;
};
