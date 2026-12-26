import { type Ref, type RefCallback, useCallback, useInsertionEffect, useRef } from "react";

import { isNullish } from "@bodynarf/utils";

import { useIsomorphicLayoutEffect } from "./useIsomorphicLayoutEffect";

type AnyRef<T> = Ref<T> | null | undefined;

type Attached<T> = Map<NonNullable<AnyRef<T>>, () => void>;

const updateRefs = <T>(attached: Attached<T>, refs: ReadonlyArray<AnyRef<T>>, element: T | null): void => {
    for (const [reference, detach] of attached) {
        if (element === null || !refs.includes(reference)) {
            attached.delete(reference);
            detach();
        }
    }

    if (element === null) {
        return;
    }

    for (const reference of refs) {
        if (isNullish(reference) || attached.has(reference)) {
            continue;
        }

        if (typeof reference === "function") {
            // React 19 callbacks may return a cleanup instead of receiving null.
            const cleanup: unknown = reference(element);

            attached.set(reference, typeof cleanup === "function" ? () => cleanup() : () => reference(null));
        } else {
            const target = reference as { current: T | null };

            target.current = element;
            attached.set(reference, () => {
                target.current = null;
            });
        }
    }
};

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
    const node = useRef<T | null>(null);
    const attached = useRef<Attached<T>>(new Map());
    const paramsRef = useRef({ refs, onSet });

    // An insertion effect runs before the callback ref is attached in the same commit, so the element goes to the current refs
    useInsertionEffect(() => {
        paramsRef.current = { refs, onSet };
    });

    // A changed recipient does not make React re-attach the stable callback.
    useIsomorphicLayoutEffect(() => {
        updateRefs(attached.current, refs, node.current);
    });

    return useCallback((element: T | null) => {
        node.current = element;
        updateRefs(attached.current, paramsRef.current.refs, element);
        paramsRef.current.onSet?.(element);
    }, []);
};
