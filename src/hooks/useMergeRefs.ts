import { type Ref, type RefCallback, useCallback, useInsertionEffect, useRef } from "react";

import { isNullish } from "@bodynarf/utils";

type AnyRef<T> = Ref<T> | null | undefined;

/**
 * Callback ref that hands the element over to several refs at once: to the `ref` prop
 * of the component and to the refs it uses itself.
 * The callback is the same on every render, so the element is not re-assigned without need
 *
 * @param refs - Refs to receive the element; a `null` or `undefined` one is skipped
 * @param onSet - Handler of every assignment, `null` included
 * @returns Callback for the `ref` attribute of the element
 *
 * @example
 * const inputRef = useRef<HTMLInputElement>(null);
 * const mergedRef = useMergeRefs([ref, inputRef]);
 * <input ref={mergedRef} />
 */
export const useMergeRefs = <T>(refs: ReadonlyArray<AnyRef<T>>, onSet?: (element: T | null) => void): RefCallback<T> => {
    const paramsRef = useRef({ refs, onSet });

    // An insertion effect runs before the callback ref is attached in the same commit, so the element goes to the current refs
    useInsertionEffect(() => {
        paramsRef.current = { refs, onSet };
    });

    return useCallback((element: T | null) => {
        paramsRef.current.refs.forEach((reference) => {
            if (typeof reference === "function") {
                reference(element);
            } else if (!isNullish(reference)) {
                (reference as { current: T | null }).current = element;
            }
        });

        paramsRef.current.onSet?.(element);
    }, []);
};
