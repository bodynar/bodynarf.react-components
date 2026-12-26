import { type RefCallback, useCallback, useRef, useState } from "react";

import { type ActionFn, isNullish } from "@bodynarf/utils";

/**
 * Tracks the focus state of a DOM element.
 * The listeners follow the element: when it is replaced or removed, they move to the new one or are taken away
 *
 * @template T - Element type (defaults to `HTMLElement`)
 * @returns A tuple `[ref, isFocused]` — attach `ref` to the target element
 *
 * @example
 * const [ref, focused] = useFocus<HTMLInputElement>();
 * <input ref={ref} className={focused ? "is-focused" : ""} />
 */
export const useFocus = <T extends HTMLElement = HTMLElement>(): [RefCallback<T>, boolean] => {
    const [focused, setFocused] = useState(false);
    const unsubscribeRef = useRef<ActionFn | null>(null);

    // The listeners are taken away by the ref itself: React calls it with `null` before an unmount.
    // A cleanup of an effect would run in the remount of StrictMode too and leave a mounted element deaf
    const ref = useCallback((element: T | null): void => {
        unsubscribeRef.current?.();
        unsubscribeRef.current = null;

        if (isNullish(element)) {
            setFocused(false);

            return;
        }

        const onFocus = (): void => setFocused(true);
        const onBlur = (): void => setFocused(false);

        element.addEventListener("focus", onFocus);
        element.addEventListener("blur", onBlur);

        unsubscribeRef.current = () => {
            element.removeEventListener("focus", onFocus);
            element.removeEventListener("blur", onBlur);
        };
    }, []);

    return [ref, focused];
};
