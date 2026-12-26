import type { BaseElementProps } from "@bbr/types";

/** A single entry in a {@link TableOfContentsProps} list. */
export type TableOfContentsItem = {
    /** Visible text of the entry. */
    label: string;

    /** CSS selector of the target element to watch and scroll to (e.g. `"#section-1"`). */
    anchor: string;

    /** Nesting level used to indent the entry (`padding-left`). Defaults to `0`. */
    order?: number;
};

/** The scrolling container, or a ref to it */
export type TableOfContentsRoot = HTMLElement | { readonly current: HTMLElement | null } | null;

/**
 * Table of contents props.
 *
 * Renders a navigation list that highlights the current section and scrolls to a section on click.
 */
export type TableOfContentsProps = BaseElementProps & {
    /** Ordered list of entries. A target that is rendered later is picked up when it appears */
    items: TableOfContentsItem[];

    /**
     * The scrolling container, or a ref to it: the sections are watched and scrolled in it.
     * When not set, the sections are watched and scrolled in the nearest ancestor that scrolls
     * its content, and in the window when there is none
     */
    root?: TableOfContentsRoot;

    /**
     * The line the sections are counted against: the part of the container height, from `0` to `1`,
     * measured from its top edge. The current section is the last one whose top edge has passed
     * the line; at the end of the scroll it is the last section
     * @default 0.3
     */
    activationLine?: number;

    /**
     * Distance in pixels left above the target of a click: the height of a sticky header.
     * The `scroll-margin-top` of the target is added to it.
     * The scroll is animated, unless the system asks to reduce motion
     * @default 0
     */
    scrollOffset?: number;
};
