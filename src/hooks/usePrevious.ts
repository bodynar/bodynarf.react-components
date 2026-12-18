import { useCallback, useEffect, useRef, useSyncExternalStore } from "react";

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

    useEffect(() => {
        ref.current = value;
    }, [value]);

    // The store never changes by itself: the hook only reads the ref through it, as a render must not read a ref directly
    const subscribe = useCallback(() => () => {}, []);
    const getSnapshot = useCallback(() => ref.current, []);

    return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
};
