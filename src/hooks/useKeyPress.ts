import { useState } from "react";

import { useEventListener } from "./useEventListener";

/**
 * Tracks whether a specific keyboard key is currently held down.
 * The key counts as released when its `keyup` is lost and the window has lost the focus
 *
 * @param targetKey - The `KeyboardEvent.key` value to watch (e.g. `"Enter"`, `"Shift"`)
 * @returns `true` while the key is pressed, `false` otherwise
 *
 * @example
 * const shiftHeld = useKeyPress("Shift");
 */
export const useKeyPress = (targetKey: string): boolean => {
    const [pressed, setPressed] = useState(false);

    useEventListener(
        "keydown",
        (event) => {
            if (event.key === targetKey) {
                setPressed(true);
            }
        },
        "window"
    );

    useEventListener(
        "keyup",
        (event) => {
            if (event.key === targetKey) {
                setPressed(false);
            }
        },
        "window"
    );

    useEventListener("blur", () => setPressed(false), "window");

    return pressed;
};
