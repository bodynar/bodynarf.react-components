import { type DependencyList, type EffectCallback, useEffect, useRef } from "react";

/**
 * A custom hook that works like `useEffect`, but skips execution on the initial render.
 *
 * @param effect - The effect callback to execute after updates (same signature as `useEffect`).
 * @param deps - Dependency array that controls when the effect should run.
 *
 * @example
 * ```tsx
 * useUpdateEffect(() => {
 *   console.log("This runs only after updates, not on the first render");
 * }, [someState]);
 * ```
 */
export const useUpdateEffect = (effect: EffectCallback, deps?: DependencyList) => {
    const isFirstRender = useRef(true);

    useEffect(() => {
        // Every mount is a first render, the StrictMode re-mount included
        isFirstRender.current = true;
    }, []);

    useEffect(() => {
        if (isFirstRender.current) {
            isFirstRender.current = false;

            return undefined;
        }

        const destroy = effect();

        // `() => onChange(value)` hands the handler result to React, which calls it as a cleanup
        return typeof destroy === "function" ? destroy : undefined;
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, deps);
};
