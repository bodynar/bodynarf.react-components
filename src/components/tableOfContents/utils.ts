import { isNullish } from "@bodynarf/utils";

/** The position of a section against the top edge of the scrolling container */
export type SectionPosition = {
    /** Anchor of the section: the selector of its element */
    anchor: string;

    /** Distance in pixels from the top edge of the container to the top edge of the section */
    top: number;
};

/** The last pixels of a long page are not always reachable exactly, so the end is counted with this tolerance */
export const SCROLL_END_TOLERANCE = 2;

/**
 * The section to mark as current: the last one whose top edge has passed the line, and the last
 * section of all at the end of the scroll, where its top edge may stay above the line
 *
 * @param sections - Positions of the sections in the order of the list
 * @param line - Distance in pixels from the top edge of the container to the activation line
 * @param isAtEnd - Whether the container is scrolled to its end
 * @returns Anchor of the section, `null` when there is none
 */
export const pickActiveAnchor = (sections: ReadonlyArray<SectionPosition>, line: number, isAtEnd: boolean): string | null => {
    const last = sections[sections.length - 1];

    if (isNullish(last)) {
        return null;
    }

    if (isAtEnd) {
        return last.anchor;
    }

    let passed: SectionPosition | undefined;

    for (const section of sections) {
        if (section.top <= line && (isNullish(passed) || section.top >= passed.top)) {
            passed = section;
        }
    }

    return passed?.anchor ?? null;
};

/**
 * Whether the container is scrolled to its end. Content that fits in the container without
 * scrolling is not at its end
 */
export const isScrolledToEnd = (scrollTop: number, containerHeight: number, scrollHeight: number): boolean =>
    scrollTop > 0 && scrollTop + containerHeight >= scrollHeight - SCROLL_END_TOLERANCE;

/**
 * Whether an element is what scrolls its content vertically: it lets the content scroll, and
 * there is more of it than fits. Content that fits is scrolled by an element further up, or by the window
 */
export const isScrollContainer = (overflowY: string, scrollHeight: number, clientHeight: number): boolean =>
    (overflowY === "auto" || overflowY === "scroll") && scrollHeight > clientHeight;

/** The position to scroll the container to, so that the target lands `offset` pixels below its top edge */
export const getScrollPosition = (targetTop: number, containerTop: number, scrollTop: number, offset: number): number =>
    targetTop - containerTop + scrollTop - offset;

/** The scrolling animation: none when the system asks to reduce motion */
export const getScrollBehavior = (prefersReducedMotion: boolean): ScrollBehavior => (prefersReducedMotion ? "instant" : "smooth");
