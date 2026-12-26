import { type CSSProperties, type FC, useCallback } from "react";

import { getClassName, isNotNullish } from "@bodynarf/utils";

import { useOverlay } from "@bbr/hooks";
import { ElementSize, type FloatPosition } from "@bbr/types";
import { getInertAttributes, getSizeClassName, mapDataAttributes } from "@bbr/utils";

import "../../../styles/tokens.scss";
import "./style.scss";

import type { FloatingPanelProps } from "../types";

/** A viewport side the panel is pinned to and its distance in px; without the distance the default one is used */
interface PinnedSide {
    /** Viewport edge the panel is pinned to */
    side: "top" | "bottom" | "left" | "right";

    /** Distance from the edge in px; unset — the default one, `1.5rem` */
    offset?: number;
}

/** Is the position a corner name of the `FloatPosition` type */
const isCorner = (position: FloatingPanelProps["position"]): position is FloatPosition => typeof position === "string";

/** Vertical side the panel is pinned to: `top` over `bottom`; an axis without any value falls back to `bottom` */
const resolveVertical = (position: FloatingPanelProps["position"]): PinnedSide => {
    if (isCorner(position)) {
        return { side: position === "top-left" || position === "top-right" ? "top" : "bottom" };
    }

    return isNotNullish(position?.top) ? { side: "top", offset: position.top } : { side: "bottom", offset: position?.bottom };
};

/** Horizontal side the panel is pinned to: `left` over `right`; an axis without any value falls back to `right` */
const resolveHorizontal = (position: FloatingPanelProps["position"]): PinnedSide => {
    if (isCorner(position)) {
        return { side: position === "top-left" || position === "bottom-left" ? "left" : "right" };
    }

    return isNotNullish(position?.left) ? { side: "left", offset: position.left } : { side: "right", offset: position?.right };
};

/** Style variable with the offset of the side; without a distance in px nothing is set and the style default is used */
const toOffset = ({ side, offset }: PinnedSide) => ({ [`--bbr-floating-panel-${side}`]: isNotNullish(offset) ? `${offset}px` : undefined });

/** A panel does not cover the page: it takes the Escape key only, the keys pressed on the page stay theirs */
const handledKeys: ReadonlyArray<string> = ["Escape"];

/** Card with any content pinned to the viewport, without an overlay */
const FloatingPanel: FC<FloatingPanelProps> = ({
    children,
    opened,
    position,
    withCloseButton = false,
    closeLabel = "Close",
    zIndex,
    size,
    onClose,

    className,
    title,
    data
}) => {
    // The key reaches the handler only while the panel is the top overlay
    const handleKeyDown = useCallback(
        (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                onClose?.();
            }
        },
        [onClose]
    );

    const { overlayRef, renderPortal } = useOverlay<HTMLDivElement>({
        open: opened,
        returnFocus: true,
        initialFocus: "first",
        zIndex,
        onKeyDown: handleKeyDown,
        handledKeys
    });

    const vertical = resolveVertical(position);
    const horizontal = resolveHorizontal(position);

    // The button has nothing to do without the handler
    const isClosable = withCloseButton && isNotNullish(onClose);

    const elClassName = getClassName([
        "bbr-floating-panel",
        "card",
        `bbr-floating-panel--${vertical.side}`,
        `bbr-floating-panel--${horizontal.side}`,
        getSizeClassName(size, ElementSize.Normal),
        isClosable ? "bbr-floating-panel--with-close-button" : "",
        opened ? "" : "bbr-floating-panel--hidden",
        className
    ]);

    const elStyle = {
        ...toOffset(vertical),
        ...toOffset(horizontal)
    } as CSSProperties;

    return renderPortal(
        <div
            {...mapDataAttributes(data)}
            {...getInertAttributes(!opened)}

            tabIndex={-1}
            title={title}
            ref={overlayRef}

            style={elStyle}
            className={elClassName}
        >
            {isClosable ? (
                <button type="button" onClick={onClose} aria-label={closeLabel} className="delete bbr-floating-panel__close" />
            ) : null}

            {children}
        </div>
    );
};

export default FloatingPanel;
