import type { BaseElementProps, SizableElement, StylableElement } from "@bbr/types";

/** Accordion panel props type */
export type AccordionProps = BaseElementProps &
    SizableElement &
    StylableElement & {
        /** Content that should be collapsed inside */
        children: React.ReactNode;

        /**
         * Collapsible panel caption.
         * Optional when the `Accordion.Header` slot is used to render custom header content;
         * the slot content takes precedence over this string.
         * @deprecated [Will be removed in v2.0] Since v1.16 — use the {@link Accordion.Header} slot instead.
         */
        caption?: string;

        /**
         * Expanded state kept by the parent. When set, the panel follows the prop: a click on the header, Enter or
         * Space on it call {@link AccordionProps.onToggle} and change nothing until the prop changes.
         * Works without regard to `defaultExpanded`
         */
        expanded?: boolean;

        /**
         * Initial expanded state.
         * Works only without `expanded`: a change of the prop after the mount is followed both ways, the panel
         * also collapses
         * @default false
         */
        defaultExpanded?: boolean;

        /**
         * Extra handler of a toggle made by the user (a click on the header, Enter or Space on it).
         * Receives `true` when the panel has just collapsed. Not called on the mount, not called when the panel
         * is expanded or collapsed by `expanded` or `defaultExpanded`.
         * Doesn't affect component logic
         */
        onToggle?: (collapsed: boolean) => void;
    };

/** Props for the {@link Accordion.Header} slot — custom content rendered in the panel header. */
export type AccordionHeaderProps = {
    /**
     * Content rendered inside the accordion header.
     * Controls inside it (buttons, links, inputs) keep their own clicks and keys: they do not toggle the panel
     */
    children: React.ReactNode;
};
