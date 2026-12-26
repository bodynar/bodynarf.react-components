import { useCallback, useEffect, useRef, useState } from "react";

import type { ActionFn } from "@bodynarf/utils";

/**
 * Get a handler that runs an async action one at a time, with a cooldown after it
 * A call made while the action is running or during the cooldown is ignored.
 * When the action fails, there is no cooldown and the error is given to the consumer
 * @param handler Action to handle
 * @param debounceTime Cooldown in milliseconds, counted from the end of the action
 * @returns Triple: whether the handler can run now; the handler; the error of the last failed action
 * @example
 * ```
 * const [canReload, onReloadClick, reloadError] = useDebounceHandler(reloadData, 3000);
 *
 * <Button
 *   disabled={!canReload}
 *   onClick={onReloadClick}
 * />
 * ```
 */
export const useDebounceHandler = (handler: () => Promise<void>, debounceTime: number): [boolean, ActionFn, unknown] => {
    const [state, setState] = useState<{ ready: boolean; error: unknown }>({ ready: true, error: undefined });
    const isRunningRef = useRef(false);

    const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
    const mounted = useRef(false);

    useEffect(() => {
        mounted.current = true;

        return () => {
            mounted.current = false;
            clearTimeout(timer.current);
        };
    }, []);

    const debouncedHandler = useCallback((): void => {
        if (isRunningRef.current) {
            return;
        }

        isRunningRef.current = true;
        setState({ ready: false, error: undefined });

        const run = async (): Promise<void> => {
            const finish = (error?: unknown): void => {
                isRunningRef.current = false;
                setState({ ready: true, error });
            };

            try {
                await handler();
            } catch (reason) {
                if (mounted.current) {
                    finish(reason);
                }

                return;
            }

            if (mounted.current) {
                timer.current = setTimeout(finish, debounceTime);
            }
        };

        void run();
    }, [handler, debounceTime]);

    return [state.ready, debouncedHandler, state.error];
};
