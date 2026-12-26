import { type PointerEvent as ReactPointerEvent, useCallback, useEffect, useRef, useState } from "react";

import { isNotNullish, isNullish } from "@bodynarf/utils";

import { getViewport } from "@bbr/utils";
import { useElementRef, useEventListener, useIsomorphicLayoutEffect } from "@bbr/hooks";

import type { FloatingWindowPosition, FloatingWindowProps } from "../types";

type DraggableOptions = Pick<
    FloatingWindowProps,
    "axis" | "constrainOffset" | "constrainToViewport" | "dragHandleSelector" | "enabled" | "excludeDragHandleSelector" | "initialPosition"
>;

/** Window coordinates, in px from the top / left viewport edges */
type Coordinates = {
    top: number;
    left: number;
};

/** Element size in px */
type Size = {
    width: number;
    height: number;
};

type DragSession = Coordinates &
    Size & {
        /** Pointer position when the drag started */
        pointerTop: number;
        pointerLeft: number;
    };

const ORIGIN: Coordinates = { top: 0, left: 0 };
const NO_POSITION: FloatingWindowPosition = {};

/** Drag handle used when `dragHandleSelector` is not passed */
const DEFAULT_DRAG_HANDLE_SELECTOR = ".bbr-floating-window__header";

/**
 * Elements that keep their own pointer behaviour and never start a drag,
 * unless the handle is such an element itself.
 */
const INTERACTIVE_ELEMENTS_SELECTOR = "a, button, input, label, select, textarea, [contenteditable]:not([contenteditable='false'])";

/** Set on `<body>` while a drag is in progress */
const DRAGGING_CLASS_NAME = "bbr-floating-window-dragging";

const clamp = (value: number, min: number, max: number): number => Math.min(max, Math.max(min, value));

const isSamePosition = (a: Coordinates, b: Coordinates): boolean => a.top === b.top && a.left === b.left;

/** A window that does not fit between the gaps is pinned to the viewport edge on the axis */
const constrainAxis = (value: number, size: number, viewport: number, offset: number): number => {
    const max = Math.max(0, viewport - size - offset);

    return max < offset ? clamp(value, 0, max) : clamp(value, offset, max);
};

/** Keeps the window inside the viewport, out of the scrollbar too */
export const constrainPosition = ({ top, left }: Coordinates, { height, width }: Size, offset: number): Coordinates => {
    const viewport = getViewport();

    return {
        top: constrainAxis(top, height, viewport.height, offset),
        left: constrainAxis(left, width, viewport.width, offset)
    };
};

const resolveInitialPosition = (position: FloatingWindowPosition | undefined, { height, width }: Size): Coordinates => {
    const { bottom, left, right, top } = position ?? NO_POSITION;
    const viewport = getViewport();

    return {
        top: top ?? (isNotNullish(bottom) ? viewport.height - height - bottom : 0),
        left: left ?? (isNotNullish(right) ? viewport.width - width - right : 0)
    };
};

const isExcluded = (target: Element, handle: Element, excludeSelector: string | undefined): boolean => {
    if (isNotNullish(excludeSelector) && isNotNullish(target.closest(excludeSelector))) {
        return true;
    }

    const interactive = target.closest(INTERACTIVE_ELEMENTS_SELECTOR);

    return isNotNullish(interactive) && !interactive.contains(handle);
};

export const useDraggableWindow = ({
    axis,
    enabled = true,
    initialPosition,
    constrainOffset = 0,
    constrainToViewport = true,
    dragHandleSelector,
    excludeDragHandleSelector
}: DraggableOptions) => {
    const ref = useElementRef<HTMLDivElement>();
    const dragSessionRef = useRef<DragSession | undefined>(undefined);
    const hasInitialPositionRef = useRef(false);
    const [position, setPosition] = useState<Coordinates>(ORIGIN);
    const [isDragging, setIsDragging] = useState(false);

    /** Moves the window; keeps the previous object when the position does not change */
    const move = useCallback(
        (next: Coordinates, size: Size) => {
            const constrained = constrainToViewport ? constrainPosition(next, size, constrainOffset) : next;

            setPosition((previous) => (isSamePosition(previous, constrained) ? previous : constrained));
        },
        [constrainOffset, constrainToViewport]
    );

    const endDrag = useCallback(() => {
        if (isNullish(dragSessionRef.current)) {
            return;
        }

        dragSessionRef.current = undefined;
        setIsDragging(false);
    }, []);

    // Applied once, when the element appears in the page: the window is rendered in a portal, so the element
    // appears after the first render. A later change of the options must not reset a dragged window
    useIsomorphicLayoutEffect(() => {
        const element = ref.current;

        if (hasInitialPositionRef.current || isNullish(element)) {
            return;
        }

        const { height, width } = element.getBoundingClientRect();

        // A window that has no size yet — it is empty until its content comes — gets its position
        // on a later render: a size of zero would put it to the far corner
        if (height === 0 && width === 0) {
            return;
        }

        hasInitialPositionRef.current = true;

        const size = { height, width };

        move(resolveInitialPosition(initialPosition, size), size);
    });

    // A window left outside the viewport by a resize could not be dragged back
    useEventListener("resize", () => {
        const element = ref.current;

        if (isNullish(element) || !constrainToViewport) {
            return;
        }

        const { height, left, top, width } = element.getBoundingClientRect();

        move({ top, left }, { height, width });
    });

    const onPointerDown = useCallback(
        (event: ReactPointerEvent<HTMLDivElement>) => {
            const element = ref.current;
            const target = event.target;

            if (
                !enabled ||
                event.button !== 0 ||
                isNotNullish(dragSessionRef.current) ||
                isNullish(element) ||
                !(target instanceof Element)
            ) {
                return;
            }

            const handle = target.closest(dragHandleSelector ?? DEFAULT_DRAG_HANDLE_SELECTOR);

            if (isNullish(handle) || !element.contains(handle) || isExcluded(target, handle, excludeDragHandleSelector)) {
                return;
            }

            const { height, left, top, width } = element.getBoundingClientRect();

            event.preventDefault();
            event.currentTarget.setPointerCapture(event.pointerId);

            dragSessionRef.current = { height, left, pointerLeft: event.clientX, pointerTop: event.clientY, top, width };
            setIsDragging(true);
        },
        [dragHandleSelector, enabled, excludeDragHandleSelector, ref]
    );

    const onPointerMove = useCallback(
        (event: ReactPointerEvent<HTMLDivElement>) => {
            const session = dragSessionRef.current;

            if (isNullish(session)) {
                return;
            }

            // The pointer is captured, so a drag finished with a missed `pointerup` shows as a released button
            if (event.buttons === 0) {
                endDrag();
                return;
            }

            const { height, left, pointerLeft, pointerTop, top, width } = session;

            move(
                {
                    top: axis === "x" ? top : Math.round(top + event.clientY - pointerTop),
                    left: axis === "y" ? left : Math.round(left + event.clientX - pointerLeft)
                },
                { height, width }
            );
        },
        [axis, move, endDrag]
    );

    // The captured pointer can leave the window, so the cursor and text selection are managed page-wide
    useEffect(() => {
        if (!isDragging) {
            return undefined;
        }

        document.body.classList.add(DRAGGING_CLASS_NAME);

        return () => document.body.classList.remove(DRAGGING_CLASS_NAME);
    }, [isDragging]);

    return {
        ref,
        position,
        isDragging,
        onPointerDown,
        onPointerMove,
        onPointerUp: endDrag,
        onPointerCancel: endDrag
    };
};
