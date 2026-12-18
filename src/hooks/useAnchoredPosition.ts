import { useCallback, useState } from "react";

import { isNullish } from "@bodynarf/utils";

import type { SidePosition } from "@bbr/types";

import { type AnchorAlign, type BoxRect, type CalculatedPosition, calculatePosition } from "../utils/position";
import type { ElementRef } from "./useElementRef";
import { useIsomorphicLayoutEffect } from "./useIsomorphicLayoutEffect";

/** Params of {@link useAnchoredPosition} */
export type UseAnchoredPositionParams = {
    /** Whether the element is shown: it is measured and followed only then */
    open: boolean;

    /** Ref of the anchor element */
    anchorRef: ElementRef<HTMLElement>;

    /** Ref of the floating element */
    floatingRef: ElementRef<HTMLElement>;

    /** Preferred side of the anchor */
    placement: SidePosition;

    /** Position of the element along the anchor
     * @default "center", or "start" with `anchorPoint`
     */
    align?: AnchorAlign;

    /**
     * Point of the viewport the element is attached to, instead of the anchor element:
     * a menu opened at the pointer
     */
    anchorPoint?: { x: number; y: number };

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

const isSamePosition = (left: CalculatedPosition | undefined, right: CalculatedPosition): boolean =>
    !isNullish(left) &&
    left.top === right.top &&
    left.left === right.left &&
    left.placement === right.placement &&
    left.maxHeight === right.maxHeight;

const getViewport = (): BoxRect => {
    // The client size leaves the scrollbar out, unlike `innerWidth` / `innerHeight`
    const { documentElement } = document;

    return { top: 0, left: 0, width: documentElement.clientWidth, height: documentElement.clientHeight };
};

/**
 * Position of a floating element next to its anchor: measured, flipped to the other side
 * when there is no room, kept inside the viewport and limited in height.
 * The coordinates suit `position: fixed`: the element is expected in a portal, see `useOverlay`.
 *
 * Returns `undefined` until the element is measured: keep it invisible until then.
 * The position is followed while the element is open: on scroll, resize and size change
 * of the anchor and of the element itself
 *
 * @param params - Anchor, element and placement rules
 * @returns Coordinates, the side used and the height limit
 */
export const useAnchoredPosition = ({
    open,
    anchorRef,
    floatingRef,
    placement,
    align,
    anchorPoint,
    offset = 8,
    padding = 8,
    flip = true,
    shift = true
}: UseAnchoredPositionParams): CalculatedPosition | undefined => {
    const [position, setPosition] = useState<CalculatedPosition | undefined>();

    const updatePosition = useCallback(() => {
        const floating = floatingRef.current;

        if (isNullish(floating)) {
            return;
        }

        const anchorElement = anchorRef.current;
        const anchorBox = !isNullish(anchorPoint)
            ? { top: anchorPoint.y, left: anchorPoint.x, width: 0, height: 0 }
            : anchorElement?.getBoundingClientRect();

        if (isNullish(anchorBox)) {
            return;
        }

        // The full size of the element, without the height limit set by the previous calculation
        const floatingSize = {
            width: floating.offsetWidth,
            height: floating.scrollHeight
        };

        const nextPosition = calculatePosition({
            anchor: anchorBox,
            floating: floatingSize,
            viewport: getViewport(),
            placement,
            align: align ?? (isNullish(anchorPoint) ? "center" : "start"),
            offset,
            padding,
            flip,
            shift
        });

        setPosition((previous) => (isSamePosition(previous, nextPosition) ? previous : nextPosition));
    }, [align, anchorRef, anchorPoint, floatingRef, placement, offset, padding, flip, shift]);

    useIsomorphicLayoutEffect(() => {
        if (!open) {
            return undefined;
        }

        updatePosition();

        const onLayoutChange = (): void => updatePosition();

        window.addEventListener("resize", onLayoutChange);

        // The capture phase catches the scroll of any container of the page
        document.addEventListener("scroll", onLayoutChange, true);

        const observer = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(onLayoutChange);

        if (!isNullish(observer)) {
            if (!isNullish(anchorRef.current)) {
                observer.observe(anchorRef.current);
            }

            if (!isNullish(floatingRef.current)) {
                observer.observe(floatingRef.current);
            }
        }

        return () => {
            window.removeEventListener("resize", onLayoutChange);
            document.removeEventListener("scroll", onLayoutChange, true);
            observer?.disconnect();
        };
    }, [open, updatePosition, anchorRef, floatingRef]);

    return position;
};
