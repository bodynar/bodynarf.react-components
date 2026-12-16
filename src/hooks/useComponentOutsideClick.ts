import { useEffect, useRef } from "react";

import { ActionFn, isNull } from "@bodynarf/utils";

const outsideClickEvents: Array<keyof DocumentEventMap> = ["pointerdown", "click"];

/** Parameters of {@link useComponentOutsideClick} */
export type UseComponentOutsideClickParams = {
    /** CSS selector of the component: a press inside an element that matches it is not an outside one */
    selector: string;

    /** Whether an outside press must be handled now, for example while the component is open. Works only while `listening` is `true` */
    enabled: boolean;

    /**
     * Whether the presses on the page are listened to at all
     * @default false
     */
    listening?: boolean;

    /** Handler of an outside press */
    onOutsideClick: ActionFn;
};

/**
 * Calls `onOutsideClick` on a press outside of the component
 * Listens to `pointerdown` in the capture phase, so an inner handler that stops the propagation
 * of the click does not hide the fact that the press happened outside the component.
 * A click without a pointer (Enter or Space on a focused element) is caught by the `click` event
 * @param params Selector, flags and the handler
 */
export const useComponentOutsideClick = (
    { selector, enabled, listening = false, onOutsideClick }: UseComponentOutsideClickParams
): void => {
    const paramsRef = useRef({ selector, enabled, onOutsideClick });

    useEffect(() => {
        paramsRef.current = { selector, enabled, onOutsideClick };
    }, [selector, enabled, onOutsideClick]);

    useEffect(() => {
        if (!listening) {
            return undefined;
        }

        const onDocumentPress = (event: Event): void => {
            const { selector, enabled, onOutsideClick } = paramsRef.current;

            if (!enabled) {
                return;
            }

            // A pointer press is handled once, by the `pointerdown` event; the `click` that follows it is skipped
            if (event instanceof MouseEvent && event.detail !== 0) {
                return;
            }

            const target = event.target;

            if (!(target instanceof Element)) {
                return;
            }

            // If the target was removed from DOM during React re-render
            // (e.g. a calendar header button replaced on view switch),
            // closest() would always return null for a detached node —
            // treating it as an outside click incorrectly. Skip such events.
            if (!document.contains(target)) {
                return;
            }

            const relatedComponent: Element | null =
                target.closest(selector);

            if (isNull(relatedComponent)) {
                onOutsideClick();
            }
        };

        outsideClickEvents.forEach(event =>
            document.addEventListener(event, onDocumentPress, true)
        );

        return (): void => outsideClickEvents.forEach(event =>
            document.removeEventListener(event, onDocumentPress, true)
        );
    }, [listening]);
};
