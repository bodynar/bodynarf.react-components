import { type DependencyList, useEffect, useRef } from "react";

import type { ActionFn } from "@bodynarf/utils";

const emptyDependencies: DependencyList = [];

/**
 * Runs the cleanup function when the component unmounts.
 * On a dependencies change the function is only remembered, to be run at the unmount with the current closure
 * @param cleanFn Cleanup function
 * @param dependencies Hook dependencies
 */
export const useUnmount = (cleanFn: ActionFn, dependencies: DependencyList = emptyDependencies) => {
    const isMountedRef = useRef(false);
    const cleanFnRef = useRef(cleanFn);

    useEffect(() => {
        cleanFnRef.current = cleanFn;
    });

    useEffect(() => {
        isMountedRef.current = true;

        return () => {
            isMountedRef.current = false;
        };
    }, []);

    useEffect(() => {
        return () => {
            // The cleanup also runs before the re-run of the effect and in the StrictMode simulated unmount,
            // both followed by a re-mount in the same task: only a real unmount leaves the component unmounted
            queueMicrotask(() => {
                if (!isMountedRef.current) {
                    cleanFnRef.current();
                }
            });
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, dependencies);
};
