import { useEffect, useRef } from "react";

import { isNullish } from "@bodynarf/utils";

/** Target of a DOM event listener: an element or the name of a global one */
export type EventListenerTarget =
    | "window"
    | "document"
    | Window
    | Document
    | HTMLElement;

const resolveTarget = (target: EventListenerTarget | null | undefined): Window | Document | HTMLElement | undefined => {
    if (target === "window") {
        return typeof window === "undefined" ? undefined : window;
    }

    if (target === "document") {
        return typeof document === "undefined" ? undefined : document;
    }

    return isNullish(target) ? undefined : target;
};

/**
 * Attaches an event listener to a given element (default: window).
 * The listener is created in an effect, so the hook can be called on the server: there no listener is created.
 *
 * @template K - Event type
 * @param event - Event name (e.g. "click", "keydown")
 * @param handler - Callback to handle the event
 * @param target - Target element: any element or one of the globals, by the object itself or by name (`"window"`, `"document"`).
 * Pass the name when the hook can be called on the server: the global objects are resolved at the moment
 * the listener is created, so they need not exist during the render.
 * Omitted — `window`; `null` or `undefined` — no listener at all
 *
 * @example
 * useEventListener("resize", () => console.log("Resized"));
 * useEventListener("keydown", onKeyDown, "document");
 */
export const useEventListener = <K extends keyof WindowEventMap>(
    event: K,
    handler: (event: WindowEventMap[K]) => void,
    target: EventListenerTarget | null | undefined = "window"
) => {
    const savedHandler = useRef(handler);

    useEffect(() => {
        savedHandler.current = handler;
    }, [handler]);

    useEffect(() => {
        const element = resolveTarget(target);

        if (isNullish(element)) {
            return undefined;
        }

        const eventListener = (event: WindowEventMap[K]): void => savedHandler.current(event);

        element.addEventListener(event, eventListener as EventListener);

        return () => element.removeEventListener(event, eventListener as EventListener);
    }, [event, target]);
};
