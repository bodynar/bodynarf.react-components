import { isNullish } from "@bodynarf/utils";

import { ElementRef } from "../useElementRef";
import { focusElement, getTabbableElements, getTabNeighbour, isTabLeaving } from "./focus";

/** Open overlay registered in the stack */
export type OverlayLayer = {
    /**
     * Ref of the layer root: the whole content of the overlay.
     * While the layer traps the focus, the Tab key does not get outside it
     */
    rootRef: ElementRef<HTMLElement>;

    /** Whether the Tab key keeps the focus inside the layer */
    trapFocus: boolean;

    /**
     * Ref of the content of the overlay (the dialog, the panel): the Tab key cycles inside it.
     * A backdrop placed in the root next to the content stays out of the cycle.
     * Without it the whole root is the content
     */
    contentRef?: ElementRef<HTMLElement>;

    /** z-index the layer is drawn with: a layer drawn above the others receives the keys first */
    zIndex?: number;

    /** Current keydown handler of the layer */
    getKeyDown: () => ((event: KeyboardEvent) => void) | undefined;

    /**
     * Whether the layer handles the key pressed now. A layer opened by the pointer (a tooltip, a panel that does
     * not cover the page) takes some keys and leaves the rest to the layers below it. Without it the layer takes every key
     */
    handlesKey?: (event: KeyboardEvent) => boolean;
};

/** z-index of the first layer; every next one is a step higher */
const baseZIndex = 1000;

const layers: Array<OverlayLayer> = [];

let isListening = false;
let layerSequence = 0;

/** The topmost layer that traps the focus and contains the `element` */
const findTrappingLayerAround = (element: Element | null): OverlayLayer | undefined => {
    for (let index = layers.length - 1; index >= 0; index--) {
        const layer = layers[index];
        const root = layer.rootRef.current;

        if (layer.trapFocus && !isNullish(root) && root.contains(element)) {
            return layer;
        }
    }

    return undefined;
};

/** The topmost layer whose root contains the `element` */
const findLayerAround = (element: Element | null): OverlayLayer | undefined => {
    for (let index = layers.length - 1; index >= 0; index--) {
        const layer = layers[index];

        if (!isNullish(layer.rootRef.current) && layer.rootRef.current.contains(element)) {
            return layer;
        }
    }

    return undefined;
};

/** The nearest layer below the `layer` that keeps the focus inside */
const findTrappingLayerBelow = (layer: OverlayLayer): OverlayLayer | undefined => {
    for (let index = layers.indexOf(layer) - 1; index >= 0; index--) {
        if (layers[index].trapFocus) {
            return layers[index];
        }
    }

    return undefined;
};

/**
 * The layer that handles the Tab key, or `undefined` when the key moves the focus as usual.
 * Inside a layer that keeps the focus the key cycles through it. Inside a layer that does not keep it
 * (a popover over a dialog) the focus moves as usual until it leaves the layer: then it goes back
 * into the dialog below. Outside every layer — the topmost one that keeps the focus
 */
const findTabLayer = (event: KeyboardEvent): OverlayLayer | undefined => {
    const layerAroundFocus = findLayerAround(document.activeElement instanceof Element ? document.activeElement : null);

    if (isNullish(layerAroundFocus)) {
        return layers.findLast(layer => layer.trapFocus);
    }

    if (layerAroundFocus.trapFocus) {
        return layerAroundFocus;
    }

    const root = layerAroundFocus.rootRef.current;

    return !isNullish(root) && isTabLeaving(root, event)
        ? findTrappingLayerBelow(layerAroundFocus)
        : undefined;
};

const moveFocusByTab = (layer: OverlayLayer, event: KeyboardEvent): void => {
    const root = layer.rootRef.current;

    if (isNullish(root)) {
        return;
    }

    const content = layer.contentRef?.current ?? root;
    const tabbableElements = getTabbableElements(content);

    if (tabbableElements.length === 0) {
        event.preventDefault();

        focusElement(content);

        return;
    }

    const firstElement = tabbableElements[0];
    const lastElement = tabbableElements[tabbableElements.length - 1];
    const activeElement = document.activeElement instanceof HTMLElement ? document.activeElement : undefined;

    // The focus outside the content — in the page behind the layer or on its backdrop: a new round starts inside
    if (isNullish(activeElement) || !content.contains(activeElement)) {
        event.preventDefault();

        focusElement(event.shiftKey ? lastElement : firstElement);

        return;
    }

    // Inside the content the browser moves the focus itself, until it is about to leave the content
    if (!isTabLeaving(content, event)) {
        return;
    }

    // The last element forwards or the first one backwards: a new round starts
    event.preventDefault();

    focusElement(event.shiftKey ? lastElement : firstElement);
};

const onDocumentKeyDown = (event: KeyboardEvent): void => {
    if (event.defaultPrevented) {
        return;
    }

    // The key goes to the topmost layer that takes it: a tooltip over a dialog closes by Escape and passes the rest
    const layer = layers.findLast(item => isNullish(item.handlesKey) || item.handlesKey(event));
    const handleKeyDown = layer?.getKeyDown();

    if (event.key === "Tab") {
        // The layer may handle the key itself: a menu closes by Tab and lets the focus go on
        handleKeyDown?.(event);

        // Below a layer that keeps the focus the Tab key does not get into the page behind it
        const tabLayer = event.defaultPrevented ? undefined : findTabLayer(event);

        if (!isNullish(tabLayer)) {
            moveFocusByTab(tabLayer, event);
        }

        return;
    }

    handleKeyDown?.(event);
};

/** Part of a keyboard event the focus move needs: fits a DOM event and a React one */
export type TabKeyEvent = {
    shiftKey: boolean;
    preventDefault: () => void;
};

/**
 * Moves the focus out of a closing layer by the Tab key, as if the layer took no place in the Tab order:
 * to the element after the `trigger`, or to the `trigger` itself (the element inside it that takes the focus)
 * with Shift. Inside a layer that traps the focus the move stays within it
 * @param exclude - Element to skip with everything inside it: the closing layer itself
 */
export const moveFocusByTabFrom = (
    trigger: HTMLElement | null | undefined,
    event: TabKeyEvent,
    exclude?: HTMLElement | null,
): void => {
    event.preventDefault();

    if (isNullish(trigger) || !trigger.isConnected) {
        return;
    }

    const scope = findTrappingLayerAround(trigger)?.rootRef.current ?? document.body;

    if (event.shiftKey) {
        focusElement(getTabbableElements(trigger)[0] ?? trigger);

        // The trigger cannot take the focus: the element before it gets it
        if (document.activeElement !== trigger && !trigger.contains(document.activeElement)) {
            focusElement(getTabNeighbour(trigger, scope, { backwards: true, exclude }));
        }

        return;
    }

    focusElement(getTabNeighbour(trigger, scope, { exclude }));
};

/**
 * Element to return the focus to when the layer closes and the element that had the focus before it opened
 * is unknown or gone: the content of the nearest layer below that keeps the focus inside
 */
export const getFocusTargetBelow = (layer: OverlayLayer): HTMLElement | undefined => {
    for (let index = layers.indexOf(layer) - 1; index >= 0; index--) {
        const lowerLayer = layers[index];

        if (lowerLayer.trapFocus) {
            return lowerLayer.contentRef?.current ?? lowerLayer.rootRef.current ?? undefined;
        }
    }

    return undefined;
};

const startListening = (): void => {
    if (isListening) {
        return;
    }

    document.addEventListener("keydown", onDocumentKeyDown);

    isListening = true;
};

const stopListening = (): void => {
    if (!isListening) {
        return;
    }

    document.removeEventListener("keydown", onDocumentKeyDown);

    isListening = false;
};

/**
 * Puts the layer on top of the stack: from now on the keys go to it before the layers below it
 * @returns Function that removes the layer from the stack
 */
export const registerLayer = (layer: OverlayLayer): (() => void) => {
    const zIndex = layer.zIndex;

    // The layer stands above the ones drawn lower and the ones opened before it at the same level:
    // the keys go to the layer the user sees on top
    const index = isNullish(zIndex)
        ? layers.length
        : layers.findIndex(item => (item.zIndex ?? Number.MAX_SAFE_INTEGER) > zIndex);

    layers.splice(index === -1 ? layers.length : index, 0, layer);

    startListening();

    return () => {
        const index = layers.indexOf(layer);

        if (index !== -1) {
            layers.splice(index, 1);
        }

        if (layers.length === 0) {
            stopListening();
        }
    };
};

/** z-index of a new layer without an explicit one: a step above the previous such layer */
export const getNextLayerZIndex = (): number => baseZIndex + ++layerSequence;

let scrollLocks = 0;

let savedScrollStyles: {
    rootOverflow: string;
    bodyOverflow: string;
    scrollbarGutter: string;
} | undefined;

/**
 * Locks the page scroll. Several overlays can lock it at once: the scroll is restored
 * only when the last one unlocks
 */
export const lockPageScroll = (): void => {
    if (scrollLocks > 0) {
        scrollLocks++;

        return;
    }

    scrollLocks = 1;

    const { body, documentElement } = document;

    savedScrollStyles = {
        rootOverflow: documentElement.style.overflow,
        bodyOverflow: body.style.overflow,
        scrollbarGutter: documentElement.style.scrollbarGutter,
    };

    documentElement.style.overflow = "hidden";
    body.style.overflow = "hidden";

    // The page does not shift when the scrollbar disappears: its place stays reserved
    documentElement.style.scrollbarGutter = "stable";
};

/** Undoes one lock of {@link lockPageScroll} */
export const unlockPageScroll = (): void => {
    if (scrollLocks === 0 || --scrollLocks > 0) {
        return;
    }

    const { body, documentElement } = document;

    documentElement.style.overflow = savedScrollStyles?.rootOverflow ?? "";
    body.style.overflow = savedScrollStyles?.bodyOverflow ?? "";
    documentElement.style.scrollbarGutter = savedScrollStyles?.scrollbarGutter ?? "";

    savedScrollStyles = undefined;
};
