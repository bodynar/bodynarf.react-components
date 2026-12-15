import { useCallback, useEffect, useRef, useState } from "react";

type UseDelayedVisibilityParams = {
    /** Delay before `show` takes effect, in milliseconds. Default is 0 */
    openDelay?: number;

    /** Delay before `scheduleHide` takes effect, in milliseconds. Default is 0 */
    closeDelay?: number;
};

/**
 * Visibility flag that changes with a delay: `show` opens after `openDelay`,
 * `scheduleHide` closes after `closeDelay`. A new call cancels the pending change,
 * and so does `cancel`: it leaves the visibility as it is.
 * `onChange` receives the value every time it is set, even when it stays the same.
 *
 * @param params - Delays in milliseconds
 * @param onChange - Handler of every change, or `undefined`
 */
export const useDelayedVisibility = (
    { openDelay = 0, closeDelay = 0 }: UseDelayedVisibilityParams = {},
    onChange?: (visible: boolean) => void,
) => {
    const [visible, setVisible] = useState(false);

    const openTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    const clearTimers = useCallback(() => {
        if (openTimerRef.current !== null) {
            clearTimeout(openTimerRef.current);
            openTimerRef.current = null;
        }

        if (closeTimerRef.current !== null) {
            clearTimeout(closeTimerRef.current);
            closeTimerRef.current = null;
        }
    }, []);

    const show = useCallback(() => {
        clearTimers();

        const open = (): void => {
            openTimerRef.current = null;

            setVisible(true);
            onChange?.(true);
        };

        if (openDelay > 0) {
            openTimerRef.current = setTimeout(open, openDelay);
        } else {
            open();
        }
    }, [clearTimers, openDelay, onChange]);

    const hide = useCallback(() => {
        clearTimers();

        setVisible(false);
        onChange?.(false);
    }, [clearTimers, onChange]);

    const scheduleHide = useCallback(() => {
        if (closeTimerRef.current !== null) {
            clearTimeout(closeTimerRef.current);
        }

        if (closeDelay > 0) {
            closeTimerRef.current = setTimeout(hide, closeDelay);
        } else {
            hide();
        }
    }, [closeDelay, hide]);

    /** Cancels a pending `show` or `scheduleHide`: the visibility stays as it is */
    const cancel = useCallback(() => clearTimers(), [clearTimers]);

    useEffect(() => clearTimers, [clearTimers]);

    return { visible, show, hide, scheduleHide, cancel };
};
