import { useCallback, useEffect, useRef, useSyncExternalStore } from "react";

// History is sampled only when the owner renders. Recording a commit must not schedule another render.
const subscribe = (): (() => void) => () => {};

/**
 * Stores and returns the previous value of a state or prop.
 *
 * @template T - Type of the stored value
 * @param value - The current value
 * @returns The previous value or `undefined` on the first render
 *
 * @example
 * const prevCount = usePrevious(count);
 */
export const usePrevious = <T>(value: T): T | undefined => {
    const ref = useRef<T | undefined>(undefined);

    const getSnapshot = useCallback(() => ref.current, []);
    const previous = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);

    // Advance history after React has checked the snapshot for this commit.
    useEffect(() => {
        ref.current = value;
    }, [value]);

    useEffect(
        () => () => {
            ref.current = undefined;
        },
        []
    );

    return previous;
};
