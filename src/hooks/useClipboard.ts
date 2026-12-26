import { useCallback, useEffect, useRef, useState } from "react";

/** Return value of {@link useClipboard} */
export type UseClipboardResult = {
    /** `true` for `resetDelay` ms after a successful copy */
    copied: boolean;

    /** Copy `text` to the clipboard. A failed copy leaves `copied` as it was */
    copy: (text: string) => void;

    /** Manually reset the `copied` flag */
    reset: () => void;
};

/**
 * Copies text to the clipboard and tracks the "just copied" state.
 * A copy made while `copied` is `true` starts the delay anew.
 *
 * @param resetDelay - How long (ms) `copied` stays `true`. Default: `2000`
 * @returns `{ copy, copied, reset }`
 *
 * @example
 * const { copy, copied } = useClipboard();
 * <button onClick={() => copy(token)}>{copied ? "Copied!" : "Copy"}</button>
 */
export const useClipboard = (resetDelay = 2000): UseClipboardResult => {
    const [copied, setCopied] = useState(false);
    const request = useRef(0);
    const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    const clearTimer = useCallback(() => {
        if (timerRef.current !== null) {
            clearTimeout(timerRef.current);
            timerRef.current = null;
        }
    }, []);

    const reset = useCallback(() => {
        request.current += 1;
        clearTimer();
        setCopied(false);
    }, [clearTimer]);

    useEffect(() => {
        const generation = request;

        return () => {
            generation.current += 1;
            clearTimer();
        };
    }, [clearTimer]);

    const copy = useCallback(
        (text: string): void => {
            const id = ++request.current;

            // Start the write inside the user gesture. Access to the API itself can throw.
            const write = async (): Promise<void> => {
                try {
                    if (typeof navigator === "undefined" || typeof navigator.clipboard?.writeText !== "function") {
                        return;
                    }

                    await navigator.clipboard.writeText(text);
                } catch {
                    return;
                }

                if (id === request.current) {
                    clearTimer();
                    setCopied(true);
                    timerRef.current = setTimeout(() => setCopied(false), resetDelay);
                }
            };

            void write();
        },
        [clearTimer, resetDelay]
    );

    return { copy, copied, reset };
};
