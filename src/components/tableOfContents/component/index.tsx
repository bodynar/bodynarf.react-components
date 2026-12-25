import { type FC, type MouseEvent, useEffect, useState } from "react";

import { getClassName, isNotNullish, isNullish } from "@bodynarf/utils";

import { mapDataAttributes } from "@bbr/utils";

import "../../../styles/tokens.scss";
import "./style.scss";

import type { TableOfContentsProps, TableOfContentsRoot } from "../types";
import { getScrollBehavior, getScrollPosition, isScrolledToEnd, isScrollContainer, pickActiveAnchor, type SectionPosition } from "../utils";

/** Pixels of left padding applied per {@link TableOfContentsItem.order} level. */
const INDENT_PER_LEVEL = 16;

const resolveRoot = (root: TableOfContentsRoot | undefined): HTMLElement | undefined =>
    root instanceof HTMLElement ? root : (root?.current ?? undefined);

/** The nearest ancestor of the element that scrolls its content, or `undefined` when the element is scrolled by the window */
const findScrollContainer = (element: HTMLElement): HTMLElement | undefined => {
    for (let ancestor = element.parentElement; isNotNullish(ancestor); ancestor = ancestor.parentElement) {
        if (isScrollContainer(getComputedStyle(ancestor).overflowY, ancestor.scrollHeight, ancestor.clientHeight)) {
            return ancestor;
        }
    }

    return undefined;
};

/** The container the element is watched and scrolled in: the given one, or the one that scrolls the element */
const resolveContainer = (root: TableOfContentsRoot | undefined, element: HTMLElement | undefined): HTMLElement | undefined =>
    resolveRoot(root) ?? (isNullish(element) ? undefined : findScrollContainer(element));

/** A fragment can name a valid HTML id that is not a valid CSS identifier. */
const resolveAnchor = (anchor: string): HTMLElement | null => {
    if (anchor.startsWith("#")) {
        const target = document.getElementById(anchor.slice(1));

        if (isNotNullish(target)) {
            return target;
        }
    }

    try {
        return document.querySelector<HTMLElement>(anchor);
    } catch {
        return null;
    }
};

/** Scrolls the container so that the target lands below a sticky header, names the target in the address and moves the focus to it */
const scrollToAnchor = (anchor: string, root: TableOfContentsRoot | undefined, offset: number): void => {
    const target = resolveAnchor(anchor);

    if (isNullish(target)) {
        return;
    }

    const container = resolveContainer(root, target);

    const scrollMarginTop = Number.parseFloat(getComputedStyle(target).scrollMarginTop) || 0;

    const top = getScrollPosition(
        target.getBoundingClientRect().top,
        container?.getBoundingClientRect().top ?? 0,
        container?.scrollTop ?? window.scrollY,
        offset + scrollMarginTop
    );
    const behavior = getScrollBehavior(window.matchMedia("(prefers-reduced-motion: reduce)").matches);

    if (isNullish(container)) {
        window.scrollTo({ top, behavior });
    } else {
        container.scrollTo({ top, behavior });
    }

    // The state of the history entry is kept: a router of the application may keep its own data there
    if (anchor.startsWith("#")) {
        history.replaceState(history.state, "", anchor);
    }

    // A section is not focusable by itself: it takes the focus once, without joining the Tab order
    if (target.hasAttribute("tabindex")) {
        target.focus({ preventScroll: true });
    } else {
        target.setAttribute("tabindex", "-1");
        target.focus({ preventScroll: true });
        target.addEventListener("blur", () => target.removeAttribute("tabindex"), { once: true });
    }
};

/**
 * Table of contents with scrollspy.
 * Highlights the current section while the container is scrolled and scrolls to a section on click
 */
const TableOfContents: FC<TableOfContentsProps> = ({
    items,
    title,
    root,
    activationLine = 0.3,
    scrollOffset = 0,

    className,
    data
}) => {
    // The list is known by its anchors: a new array with the same anchors does not start the tracking anew
    const anchorsKey = JSON.stringify(items.map(({ anchor }) => anchor));

    const [activeAnchor, setActiveAnchor] = useState<string | null>(null);

    useEffect(() => {
        const anchors: Array<string> = JSON.parse(anchorsKey);
        const [firstAnchor] = anchors;
        const targets = new Map<string, HTMLElement>();
        const watcher = new MutationObserver(() => schedule());

        let hasMissing = true;
        let frameId = 0;
        let isWatching = false;

        const update = (): void => {
            frameId = 0;

            // Every target is looked up again: one that is not rendered yet, or was replaced, is picked up when it appears
            let isMissing = false;

            for (const anchor of anchors) {
                if (targets.get(anchor)?.isConnected) {
                    continue;
                }

                targets.delete(anchor);

                const element = resolveAnchor(anchor);

                if (isNullish(element)) {
                    isMissing = true;
                    continue;
                }

                targets.set(anchor, element);
            }

            hasMissing = isMissing;

            // Without `root` the container is looked up by the first section on every update: the layout may change
            const container = resolveContainer(root, isNullish(firstAnchor) ? undefined : targets.get(firstAnchor));

            const containerTop = container?.getBoundingClientRect().top ?? 0;
            const containerHeight = container?.clientHeight ?? window.innerHeight;
            const scrollTop = container?.scrollTop ?? window.scrollY;
            const scrollHeight = container?.scrollHeight ?? document.documentElement.scrollHeight;

            const sections = anchors.flatMap((anchor): SectionPosition[] => {
                const element = targets.get(anchor);

                return isNotNullish(element) ? [{ anchor, top: element.getBoundingClientRect().top - containerTop }] : [];
            });

            setActiveAnchor(
                pickActiveAnchor(sections, containerHeight * activationLine, isScrolledToEnd(scrollTop, containerHeight, scrollHeight))
            );

            // A target that is not rendered yet is looked up again when the document changes
            if (hasMissing && !isWatching) {
                watcher.observe(document, { childList: true, subtree: true });
                isWatching = true;
            } else if (!hasMissing && isWatching) {
                watcher.disconnect();
                isWatching = false;
            }
        };

        // The positions are read once per frame, however many scroll events came in it
        const schedule = (): void => {
            if (frameId === 0) {
                frameId = requestAnimationFrame(update);
            }
        };

        // The scroll event does not bubble: a capturing listener on the document gets it from any element,
        // and without `root` the container is any element that scrolls the sections
        const scrollTarget = resolveRoot(root) ?? document;

        scrollTarget.addEventListener("scroll", schedule, { capture: true, passive: true });
        window.addEventListener("resize", schedule);

        schedule();

        return () => {
            cancelAnimationFrame(frameId);
            watcher.disconnect();

            scrollTarget.removeEventListener("scroll", schedule, { capture: true });
            window.removeEventListener("resize", schedule);
        };
    }, [anchorsKey, root, activationLine]);

    const onItemClick = (anchor: string) => (event: MouseEvent<HTMLAnchorElement>) => {
        event.preventDefault();

        scrollToAnchor(anchor, root, scrollOffset);
    };

    const containerClassName = getClassName([
        "bbr-table-of-contents",
        // The classes with the old root `bbr-toc` are kept for the styles of the application; they are removed in the next major version
        "bbr-toc",
        className
    ]);

    const dataAttributes = mapDataAttributes(data);

    return (
        <nav
            {...dataAttributes}

            aria-label={title}
            className={containerClassName}
        >
            {isNotNullish(title) ? <p className="bbr-table-of-contents__title bbr-toc__title">{title}</p> : null}
            <ul className="bbr-table-of-contents__list bbr-toc__list">
                {items.map((item) => {
                    const isActive = activeAnchor === item.anchor;

                    const linkClassName = getClassName(["bbr-table-of-contents__link", "bbr-toc__link", isActive ? "is-active" : ""]);

                    return (
                        <li
                            key={item.anchor}

                            className="bbr-table-of-contents__item bbr-toc__item"
                            style={{ paddingLeft: (item.order ?? 0) * INDENT_PER_LEVEL }}
                        >
                            <a
                                href={item.anchor}
                                className={linkClassName}
                                onClick={onItemClick(item.anchor)}
                                aria-current={isActive ? "location" : undefined}
                            >
                                {item.label}
                            </a>
                        </li>
                    );
                })}
            </ul>
        </nav>
    );
};

export default TableOfContents;
