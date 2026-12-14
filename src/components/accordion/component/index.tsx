import { Children, FC, isValidElement, ReactNode, useCallback, useEffect, useRef, useState } from "react";

import { emptyFn, getClassName, isNotNullish } from "@bodynarf/utils";

import { ElementSize } from "@bbr/types";
import { getElementColorClassName, getSizeClassName, mapDataAttributes } from "@bbr/utils";
import Icon from "@bbr/components/icon";

import "./style.scss";

import { AccordionHeaderProps, AccordionProps } from "..";
import AccordionHeader from "../components/header";

/** Content inside the header that keeps its own click: it does not toggle the panel */
const HEADER_CONTROLS = [
    "a[href]",
    "button",
    "input",
    "select",
    "textarea",
    "label",
    "summary",
    "[contenteditable]:not([contenteditable='false'])",
    "[tabindex]",
    "[role='button']",
    "[role='link']",
].join(", ");

/** Accordion panel */
const Accordion: FC<AccordionProps> = ({
    children, caption,
    style, size = ElementSize.Normal,
    defaultExpanded = false,
    onToggle = emptyFn,

    className, title, data,
}) => {
    const [isExpanded, setIsExpanded] = useState(defaultExpanded);
    const [maxHeight, setMaxHeight] = useState<number | undefined>(defaultExpanded ? undefined : 0);
    const expandablePanelRef = useRef<HTMLDivElement>(null);

    const toggleCollapse = useCallback(
        () => {
            const nextMaxHeight = isExpanded ? 0 : expandablePanelRef.current!.scrollHeight;

            setMaxHeight(nextMaxHeight);
            onToggle(nextMaxHeight === 0);
        },
        [isExpanded, onToggle]
    );

    const onHeaderClick = useCallback(
        (event: React.MouseEvent<HTMLDivElement>) => {
            // `closest` stops on the header itself: it has `tabindex` and `role="button"`
            const control = (event.target as Element).closest(HEADER_CONTROLS);

            if (control !== null && control !== event.currentTarget) {
                return;
            }

            toggleCollapse();
        },
        [toggleCollapse]
    );

    const onHeaderKeyDown = useCallback(
        (event: React.KeyboardEvent<HTMLDivElement>) => {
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

    useEffect(() => {
        if (defaultExpanded && isNotNullish(expandablePanelRef.current)) {
            setMaxHeight(expandablePanelRef.current.scrollHeight);
        }
    }, [defaultExpanded, size]);

    useEffect(() => setIsExpanded(maxHeight !== 0), [maxHeight]);

    const elClassName = getClassName([
        "bbr-accordion",
        "message",
        getElementColorClassName(style),
        getSizeClassName(size),
        className,
    ]);

    const dataAttributes = mapDataAttributes(data);

    let headerContent: ReactNode = null;

    Children.forEach(children, child => {
        if (isValidElement(child) && child.type === AccordionHeader) {
            headerContent = (child.props as AccordionHeaderProps).children;
        }
    });

    return (
        <article
            {...dataAttributes}

            className={elClassName}
            aria-expanded={isExpanded}
        >
            <div
                tabIndex={0}
                role="button"
                onClick={onHeaderClick}
                aria-expanded={isExpanded}
                onKeyDown={onHeaderKeyDown}
                className="message-header is-unselectable"
            >
                <span title={title}>
                    {headerContent ?? caption}
                </span>
                <Icon
                    size={size}
                    name="arrow-down"
                />
            </div>

            <div
                className="message-body"
                ref={expandablePanelRef}
                style={{ maxHeight: `${maxHeight}px` }}
            >
                <div className="message-body__content">
                    {children}
                </div>
            </div>
        </article>
    );
};

export default Accordion;
