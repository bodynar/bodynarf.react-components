import { type DependencyList, useEffect, useRef } from "react";

import type { ActionFn } from "@bodynarf/utils";

/**
 * Runs the cleanup function when the component unmounts.
 * On a dependencies change the function is only remembered, to be run at the unmount with the current closure
 * @param cleanFn Cleanup function
 * @param dependencies Accepted for backwards compatibility. Cleanup always uses the latest closure.
 */
export const useUnmount: (cleanFn: ActionFn, dependencies?: DependencyList) => void = (cleanFn) => {
    const generation = useRef(0);
    const cleanFnRef = useRef(cleanFn);

    useEffect(() => {
        cleanFnRef.current = cleanFn;
    });

    useEffect(() => {
        const lifecycle = generation;
        const mount = ++lifecycle.current;

        return () => {
            // StrictMode immediately mounts again, invalidating the simulated unmount.
            queueMicrotask(() => {
                if (lifecycle.current === mount) {
                    cleanFnRef.current();
                }
            });
        };
    }, []);
};
