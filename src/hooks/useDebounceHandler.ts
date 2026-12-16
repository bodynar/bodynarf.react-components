import { useCallback, useRef, useState } from "react";

import { ActionFn, isUndefined } from "@bodynarf/utils";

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
export const useDebounceHandler = (
    handler: () => Promise<void>,
    debounceTime: number
): [boolean, ActionFn, unknown] => {
    const [state, setState] = useState<{ ready: boolean; error: unknown }>({ ready: true, error: undefined });
    const isRunningRef = useRef(false);

    const debouncedHandler = useCallback((): void => {
        if (isRunningRef.current) {
            return;
        }

        isRunningRef.current = true;
        setState({ ready: false, error: undefined });

        const run = async (): Promise<void> => {
            let error: unknown = undefined;

            try {
                await handler();
            } catch (reason) {
                error = reason;
            }

            if (isUndefined(error)) {
                await new Promise<void>(resolve => setTimeout(resolve, debounceTime));
            }

            isRunningRef.current = false;
            setState({ ready: true, error });
        };

        void run();
    }, [handler, debounceTime]);

    return [state.ready, debouncedHandler, state.error];
};
