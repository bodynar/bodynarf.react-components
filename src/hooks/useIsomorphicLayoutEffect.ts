import { type EffectCallback, type DependencyList, useEffect, useLayoutEffect } from "react";

/**
 * `useLayoutEffect` that is safe on the server: React 18 warns when the hook is called there,
 * so without `window` it turns into `useEffect`
 *
 * @param effect - Imperative function that sets up the layer
 * @param deps - Dependency array that controls when the effect should run
 */
export const useIsomorphicLayoutEffect: (effect: EffectCallback, deps?: DependencyList) => void =
    typeof window === "undefined" ? useEffect : useLayoutEffect;
