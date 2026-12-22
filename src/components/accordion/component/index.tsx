import { type FC, type MouseEvent, type KeyboardEvent, useCallback, useEffect, useMemo, useRef, useState } from "react";

import { emptyFn, getClassName, isNotNullish, isNullish } from "@bodynarf/utils";

import { ElementSize } from "@bbr/types";
import {
    getElementColorClassName,
    getInertAttributes,
    getSizeClassName,
    INTERACTIVE_CONTENT_SELECTOR,
    mapDataAttributes
} from "@bbr/utils";
import { useIsomorphicLayoutEffect, useStableId } from "@bbr/hooks";
import Icon from "@bbr/components/icon";

import "../../../styles/tokens.scss";
import "./style.scss";

import type { AccordionProps } from "../types";
import AccordionHeader from "../components/header";
import { findHeaderContent } from "../utils";

/**
 * Accordion panel.
 * Keeps the expanded state itself from `defaultExpanded`, or follows `expanded`
 */
const Accordion: FC<AccordionProps> = ({
    children,
    // eslint-disable-next-line @typescript-eslint/no-deprecated -- a deprecated prop stays supported until it is removed
    caption,
    style,
    size = ElementSize.Normal,
    expanded: controlledExpanded,
    defaultExpanded = false,
    onToggle = emptyFn,

    className,
    title,
    data
}) => {
    const [internalExpanded, setInternalExpanded] = useState(defaultExpanded);
    const [prevDefaultExpanded, setPrevDefaultExpanded] = useState(defaultExpanded);
    // `undefined`: the height of the panel is not limited (expanded from the start)
    const [maxHeight, setMaxHeight] = useState<number | undefined>(defaultExpanded ? undefined : 0);
    const expandablePanelRef = useRef<HTMLDivElement>(null);
    const panelId = useStableId();
    const headerId = useStableId();

    const isExpanded = useMemo(() => controlledExpanded ?? internalExpanded, [controlledExpanded, internalExpanded]);

    // A layout effect, before the paint: the browser takes the new limit together with the old one, so the move starts from it
    useIsomorphicLayoutEffect(() => {
        const panel = expandablePanelRef.current;

        if (isNullish(panel) || isExpanded !== (maxHeight === 0)) {
            return;
        }

        setMaxHeight(isExpanded ? panel.scrollHeight : 0);
    }, [isExpanded, maxHeight]);

    // The size changes the height of the content: the limit of an expanded panel is measured again
    useEffect(() => {
        if (isExpanded && isNotNullish(expandablePanelRef.current)) {
            setMaxHeight(expandablePanelRef.current.scrollHeight);
        }
    }, [isExpanded, size]);

    const toggleCollapse = useCallback(() => {
        if (isNullish(controlledExpanded)) {
            setInternalExpanded((expanded) => !expanded);
        }

        onToggle(isExpanded);
    }, [controlledExpanded, isExpanded, onToggle]);

    const onHeaderClick = useCallback(
        (event: MouseEvent<HTMLDivElement>) => {
            // A control inside the header keeps its click to itself; `closest` stops on the header itself
            const control = (event.target as Element).closest(INTERACTIVE_CONTENT_SELECTOR);

            if (control !== null && control !== event.currentTarget) {
                return;
            }

            toggleCollapse();
        },
        [toggleCollapse]
    );

    const onHeaderKeyDown = useCallback(
        (event: KeyboardEvent<HTMLDivElement>) => {
            if (event.target !== event.currentTarget) {
                return;
            }

            if (event.key !== "Enter" && event.key !== " ") {
                return;
            }

            event.preventDefault();
            toggleCollapse();
        },
        [toggleCollapse]
    );

    // The panel keeps its state itself: a `defaultExpanded` that changed after the mount is followed, both ways
    if (isNullish(controlledExpanded) && defaultExpanded !== prevDefaultExpanded) {
        setPrevDefaultExpanded(defaultExpanded);
        setInternalExpanded(defaultExpanded);
    }

    const elClassName = getClassName(["bbr-accordion", "message", getElementColorClassName(style), getSizeClassName(size), className]);

    const dataAttributes = mapDataAttributes(data);

    return (
        <article
            {...dataAttributes}

            className={elClassName}
        >
            <div
                tabIndex={0}
                role="button"
                id={headerId}
                onClick={onHeaderClick}
                aria-controls={panelId}
                aria-expanded={isExpanded}
                onKeyDown={onHeaderKeyDown}
                className="message-header is-unselectable"
            >
                <span title={title}>{findHeaderContent(children, AccordionHeader) ?? caption}</span>
                <Icon size={size} name="arrow-down" />
            </div>

            <div
                {...getInertAttributes(!isExpanded)}

                id={panelId}
                role="region"
                className="message-body"
                ref={expandablePanelRef}
                aria-labelledby={headerId}
                style={{ maxHeight: `${maxHeight}px` }}
            >
                <div className="message-body__content">{children}</div>
            </div>
        </article>
    );
};

export default Accordion;
