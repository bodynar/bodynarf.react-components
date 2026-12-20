import type { SidePosition } from "@bbr/types";

/** Rectangle in the viewport coordinates; `DOMRect` fits */
export type BoxRect = {
    /** Distance from the top edge of the viewport */
    top: number;

    /** Distance from the left edge of the viewport */
    left: number;

    /** Width of the rectangle */
    width: number;

    /** Height of the rectangle */
    height: number;
};

/** Position of the element along the anchor */
export type AnchorAlign =
    /** The element is centered on the anchor */
    | "center"
    /** The near edge of the element is level with the near edge of the anchor */
    | "start";

/** Params of {@link calculatePosition} */
export type CalculatePositionParams = {
    /**
     * Rectangle of the element the floating one is attached to.
     * For a menu opened at the pointer — a zero-size rectangle at its point
     */
    anchor: BoxRect;

    /** Size of the floating element before it is limited */
    floating: { width: number; height: number };

    /** Area the element must stay inside: the viewport or the scrollable container */
    viewport: BoxRect;

    /** Preferred side of the anchor */
    placement: SidePosition;

    /** Position of the element along the anchor
     * @default "center"
     */
    align?: AnchorAlign;

    /** Gap between the anchor and the element, in pixels
     * @default 8
     */
    offset?: number;

    /** Distance kept from the viewport edges when there is room for it, in pixels
     * @default 8
     */
    padding?: number;

    /** Put the element on the opposite side when the preferred one has no room for it
     * @default true
     */
    flip?: boolean;

    /** Move the element along the anchor to keep it inside the viewport
     * @default true
     */
    shift?: boolean;
};

/** Result of {@link calculatePosition}: the coordinates of `position: fixed` */
export type CalculatedPosition = {
    /** Distance from the top edge of the viewport */
    top: number;

    /** Distance from the left edge of the viewport */
    left: number;

    /** Side that is actually used: differs from the preferred one after the flip */
    placement: SidePosition;

    /**
     * Height the element can take on this side without going beyond the viewport.
     * `null` when the element fits as it is
     */
    maxHeight: number | null;

    /** Distance from the near edge of the element to the center of the anchor, along the anchor */
    arrowOffset: number;
};

/**
 * The viewport without the scrollbar, in the coordinates of `position: fixed`
 */
export const getViewport = (): BoxRect => {
    // The client size leaves the scrollbar out, unlike `innerWidth` / `innerHeight`
    const { documentElement } = document;

    return { top: 0, left: 0, width: documentElement.clientWidth, height: documentElement.clientHeight };
};

const oppositeSide: Record<SidePosition, SidePosition> = {
    top: "bottom",
    bottom: "top",
    left: "right",
    right: "left"
};

/**
 * Position of a floating element next to its anchor, without measurements of its own:
 * flips it to the opposite side when there is no room, moves it along the anchor
 * to keep it inside the viewport and limits its height
 *
 * @param params - Anchor, element, viewport and placement rules
 * @returns Coordinates, the side used and the height limit
 */
export const calculatePosition = ({
    anchor,
    floating,
    viewport,
    placement,
    align = "center",
    offset = 8,
    padding = 8,
    flip = true,
    shift = true
}: CalculatePositionParams): CalculatedPosition => {
    const isVertical = placement === "top" || placement === "bottom";

    const viewportStart = isVertical ? viewport.top : viewport.left;
    const viewportEnd = isVertical ? viewport.top + viewport.height : viewport.left + viewport.width;
    const anchorStart = isVertical ? anchor.top : anchor.left;
    const anchorEnd = isVertical ? anchor.top + anchor.height : anchor.left + anchor.width;
    const floatingMainSize = isVertical ? floating.height : floating.width;

    const getSpace = (side: SidePosition): number =>
        side === "bottom" || side === "right" ? viewportEnd - anchorEnd - offset - padding : anchorStart - offset - viewportStart - padding;

    const preferredSpace = getSpace(placement);
    const oppositeSpace = getSpace(oppositeSide[placement]);

    const isFlipped = flip && preferredSpace < floatingMainSize && oppositeSpace > preferredSpace;
    const side = isFlipped ? oppositeSide[placement] : placement;
    const space = Math.max(isFlipped ? oppositeSpace : preferredSpace, 0);

    const isAfterAnchor = side === "bottom" || side === "right";

    const heightLimit = isVertical ? space : viewport.height - padding * 2;

    const maxHeight = heightLimit < floating.height ? Math.max(heightLimit, 0) : null;

    // Above the anchor a limited element ends at it: it starts lower than the whole one would
    const mainSize = !isAfterAnchor && isVertical && maxHeight !== null ? maxHeight : floatingMainSize;

    const mainStart = isAfterAnchor ? anchorEnd + offset : anchorStart - offset - mainSize;

    const anchorCrossStart = isVertical ? anchor.left : anchor.top;
    const anchorCrossSize = isVertical ? anchor.width : anchor.height;
    const floatingCrossSize = isVertical ? floating.width : floating.height;
    const anchorCrossCenter = anchorCrossStart + anchorCrossSize / 2;

    let crossStart = align === "center" ? anchorCrossCenter - floatingCrossSize / 2 : anchorCrossStart;

    const crossViewportStart = isVertical ? viewport.left : viewport.top;
    const crossViewportEnd = isVertical ? viewport.left + viewport.width : viewport.top + viewport.height;

    const minCross = crossViewportStart + padding;
    const maxCross = crossViewportEnd - padding - floatingCrossSize;

    // A wider element than the viewport is placed against its near edge
    if (shift) {
        crossStart = maxCross < minCross ? minCross : Math.min(Math.max(crossStart, minCross), maxCross);
    }

    const top = Math.round(isVertical ? mainStart : crossStart);
    const left = Math.round(isVertical ? crossStart : mainStart);

    return {
        top,
        left,
        placement: side,
        maxHeight,
        arrowOffset: Math.round(anchorCrossCenter - crossStart)
    };
};
