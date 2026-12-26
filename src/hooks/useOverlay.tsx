import { type ReactNode, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";

import { isNullish } from "@bodynarf/utils";

import { type ElementRef, useElementRef } from "./useElementRef";
import { useIsomorphicLayoutEffect } from "./useIsomorphicLayoutEffect";
import { focusElement, getTabbableElements } from "./overlay/focus";
import {
    getFocusTargetBelow,
    getNextLayerZIndex,
    lockPageScroll,
    type OverlayLayer,
    registerLayer,
    unlockPageScroll
} from "./overlay/layerStack";

/** Whether the element can take the focus back: it is on the page and is not the page itself */
const isUsableFocusTarget = (element: HTMLElement | undefined): element is HTMLElement =>
    !isNullish(element) && element.isConnected && element !== document.body && element !== document.documentElement;

/** Where the focus goes when the overlay opens */
export type OverlayInitialFocus =
    /** The root element of the overlay: it takes the focus with `tabIndex={-1}` */
    | "container"
    /** The first element inside that can take the focus, or the root when there is none */
    | "first";

/** Params of {@link useOverlay} */
export type UseOverlayParams = {
    /** Is the overlay open now. A closed overlay is not registered in the layer stack */
    open: boolean;

    /**
     * Lock the scroll of the page while the overlay is open.
     * The lock of several open overlays is counted: the scroll returns when the last one closes
     */
    lockScroll?: boolean;

    /**
     * Keep the focus inside the overlay while it is open: the Tab key cycles through the elements
     * that take the focus inside the root element. A backdrop rendered next to the root in the portal
     * does not get into the cycle. Unless `initialFocus` says otherwise, the focus moves into the root
     * when the overlay opens
     */
    trapFocus?: boolean;

    /**
     * Where the focus goes when the overlay opens.
     * Without it — into the root when `trapFocus` is set, nowhere otherwise
     */
    initialFocus?: OverlayInitialFocus;

    /**
     * Return the focus to the element that had it when the overlay opened, once the overlay closes
     * and nothing else has taken the focus by then: a new overlay opened from this one keeps it.
     * When that element is gone, the focus goes to the overlay below that keeps the focus inside
     * @default trapFocus
     */
    returnFocus?: boolean;

    /**
     * z-index of the overlay. Among the open overlays the keys go to the one drawn on top:
     * an overlay with a lower value takes them after the overlays above it
     * @default a step above the overlays opened before it without an explicit value
     */
    zIndex?: number;

    /**
     * Keys of `onKeyDown` the overlay takes in the stack (`"Escape"`, `"Tab"`): the other keys go
     * to the overlays below it, like they do when it is closed. For an overlay that does not cover the page —
     * a tooltip, a panel the page stays usable under. Without it the overlay takes every key while it is open.
     * Without `onKeyDown` the overlay takes no keys at all
     */
    handledKeys?: ReadonlyArray<string>;

    /**
     * Keydown handler of the overlay: receives the keys pressed while the overlay is on top of the stack.
     * A key handled inside the overlay with `preventDefault()` does not reach the handler.
     * An overlay with the handler is registered in the stack.
     * The Tab key gets here first: unless the handler cancels the event, the key is then processed
     * by the overlay that keeps the focus inside (`trapFocus`) — with or without this handler
     */
    onKeyDown?: (event: KeyboardEvent) => void;
};

/** Result of {@link useOverlay} */
export type UseOverlayResult<T extends HTMLElement> = {
    /** True when the overlay can be rendered: in the browser after the first render. On the server — `false` */
    isReady: boolean;

    /** Ref of the root element of the overlay content */
    overlayRef: ElementRef<T>;

    /**
     * Puts the overlay content in a portal on `body`: there it is not clipped by the containers
     * of the consumer and does not depend on their `transform`.
     * The root element of the content is expected to be `position: fixed`
     * (`position: absolute` inside the portal would take the size of an empty wrapper).
     * Nothing is rendered while `isReady` is `false`
     */
    renderPortal: (children: ReactNode) => ReactNode;
};

/**
 * Common base of the overlays drawn over the page.
 * Takes the content to a portal, stacks the overlays so that only the top one handles the keys,
 * locks the page scroll, keeps the focus inside and returns it on close.
 *
 * Call the hook before any early `return`: it is safe on the server, where nothing is rendered
 *
 * @template T - Type of the overlay root element
 * @param params - State and behaviour of the overlay
 * @returns Readiness flag, ref of the root and the portal renderer
 */
export const useOverlay = <T extends HTMLElement = HTMLDivElement>({
    open,
    onKeyDown,
    handledKeys,
    lockScroll = false,
    trapFocus = false,
    initialFocus,
    returnFocus = trapFocus,
    zIndex
}: UseOverlayParams): UseOverlayResult<T> => {
    // An overlay is in the stack when it has something to do there
    const isInStack = !isNullish(onKeyDown) || trapFocus || returnFocus;
    const overlayRef = useElementRef<T>();
    const hostRef = useRef<HTMLDivElement>(null);
    const returnFocusTargetRef = useRef<HTMLElement | null>(null);
    const autoZIndexRef = useRef<number | undefined>(undefined);
    const returnFocusRef = useRef(returnFocus);
    const onKeyDownRef = useRef(onKeyDown);
    const handledKeysRef = useRef(handledKeys);
    const [isReady, setIsReady] = useState(false);

    // Stable, so that the layer is not registered anew on every render.
    // An overlay without a key handler takes no keys: it stays in the stack for the focus only
    const handlesKey = useCallback((event: KeyboardEvent): boolean => {
        if (isNullish(onKeyDownRef.current)) {
            return false;
        }

        return handledKeysRef.current?.includes(event.key) ?? true;
    }, []);

    useIsomorphicLayoutEffect(() => {
        returnFocusRef.current = returnFocus;
        onKeyDownRef.current = onKeyDown;
        handledKeysRef.current = handledKeys;
    }, [onKeyDown, handledKeys, returnFocus]);

    // Only a trap takes the focus without an explicit target: an overlay must not pull it away for nothing
    const focusTarget = useMemo(() => initialFocus ?? (trapFocus ? "container" : undefined), [initialFocus, trapFocus]);

    useIsomorphicLayoutEffect(() => {
        setIsReady(true);

        return () => setIsReady(false);
    }, []);

    useIsomorphicLayoutEffect(() => {
        if (!open || !isReady) {
            return undefined;
        }

        const host = hostRef.current;
        const layerRoot = host ?? overlayRef.current ?? null;
        // Option changes must not bring a lower layer above a later one.
        autoZIndexRef.current ??= getNextLayerZIndex();
        const layerZIndex = zIndex ?? autoZIndexRef.current;

        // The whole portal is the layer: a backdrop rendered in it is inside the trap as well
        const layer: OverlayLayer | undefined = isInStack
            ? {
                  rootRef: !isNullish(host) ? hostRef : overlayRef,
                  contentRef: overlayRef,
                  trapFocus,
                  handlesKey,
                  zIndex: layerZIndex,
                  getKeyDown: () => onKeyDownRef.current
              }
            : undefined;

        const unregisterLayer = isNullish(layer) ? undefined : registerLayer(layer);

        const activeElement = document.activeElement instanceof HTMLElement ? document.activeElement : undefined;

        // The focus is already inside the overlay: the element to return to stays the same
        if (
            isNullish(returnFocusTargetRef.current) &&
            (isNullish(layerRoot) || isNullish(activeElement) || !layerRoot.contains(activeElement))
        ) {
            // With nothing focused before the overlay, the focus goes to the overlay below that keeps it
            returnFocusTargetRef.current = isUsableFocusTarget(activeElement)
                ? activeElement
                : ((isNullish(layer) ? undefined : getFocusTargetBelow(layer)) ?? null);
        }

        if (!isNullish(host)) {
            host.style.zIndex = String(layerZIndex);
        }

        return unregisterLayer;
    }, [open, isReady, isInStack, trapFocus, zIndex, overlayRef, handlesKey]);

    useIsomorphicLayoutEffect(() => {
        if (!open || !isReady || !lockScroll) {
            return undefined;
        }

        lockPageScroll();

        return unlockPageScroll;
    }, [open, isReady, lockScroll]);

    // A passive effect: the content is measured and made visible by then
    useEffect(() => {
        if (!open || !isReady || isNullish(focusTarget)) {
            return undefined;
        }

        const root = overlayRef.current;

        if (isNullish(root) || root.contains(document.activeElement)) {
            return undefined;
        }

        const target = focusTarget === "first" ? (getTabbableElements(root)[0] ?? root) : root;

        focusElement(target);

        return undefined;
    }, [open, isReady, focusTarget, overlayRef]);

    useEffect(() => {
        if (!open || !isReady) {
            return undefined;
        }

        // A hidden panel may stay mounted and retain focus after the layer has left the stack.
        const layerRoot = hostRef.current ?? overlayRef.current;

        return () => {
            const target = returnFocusTargetRef.current;

            autoZIndexRef.current = undefined;
            returnFocusTargetRef.current = null;

            if (!returnFocusRef.current || isNullish(target) || !target.isConnected) {
                return;
            }

            // Another element has already taken the focus — a new overlay opened from this one, for example:
            // the focus stays there
            const activeElement = document.activeElement;
            const isFocusLost =
                !(activeElement instanceof HTMLElement) ||
                activeElement === document.body ||
                (!isNullish(layerRoot) && layerRoot.contains(activeElement));

            if (isFocusLost) {
                focusElement(target);
            }
        };
    }, [open, isReady, overlayRef]);

    const renderPortal = useCallback(
        (children: ReactNode): ReactNode => {
            if (!isReady) {
                return null;
            }

            return createPortal(
                <div ref={hostRef} className="bbr-portal" style={{ position: "relative" }}>
                    {children}
                </div>,
                document.body
            );
        },
        [isReady]
    );

    return { isReady, overlayRef, renderPortal };
};
