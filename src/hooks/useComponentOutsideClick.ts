import { DependencyList, useCallback, useEffect } from "react";

import { isNull, ActionFn } from "@bodynarf/utils";

const outsideClickEvents: Array<keyof DocumentEventMap> = ["pointerdown", "click"];

/**
 * Subscribe to component outside click
 * Listens to `pointerdown` in the capture phase, so an inner handler that stops the propagation
 * of the click does not hide the fact that the press happened outside the component.
 * A click without a pointer (Enter or Space on a focused element) is caught by the `click` event
 * @param selector Component root selector
 * @param clickHandleCondition Condition to handle document click
 * @param clickHandleChange Handler of outside component click
 * @param clickListenCondition Condition to start listening document clicks
 * @param dependencies Additional dependencies to update hook
 */
export const useComponentOutsideClick = (
    selector: string,
    clickHandleCondition: boolean,
    clickHandleChange: ActionFn,
    clickListenCondition = false,
    dependencies: DependencyList = []
): void => {
    const onDocumentClick = useCallback(
        (event: Event): void => {
            if (!clickHandleCondition) {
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
                clickHandleChange();
            }
        // eslint-disable-next-line react-hooks/exhaustive-deps
        }, [clickHandleCondition, selector, clickHandleChange, dependencies]);

    useEffect(() => {
        if (clickListenCondition) {
            outsideClickEvents.forEach(event =>
                document.addEventListener(event, onDocumentClick, true)
            );

            return (): void => outsideClickEvents.forEach(event =>
                document.removeEventListener(event, onDocumentClick, true)
            );
        }

        return () => { };
    }, [clickListenCondition, onDocumentClick]);
};
