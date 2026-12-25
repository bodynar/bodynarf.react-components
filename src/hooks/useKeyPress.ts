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
    const [pressedKey, setPressedKey] = useState<string>();

    useEventListener(
        "keydown",
        (event) => {
            if (event.key === targetKey) {
                setPressedKey(event.key);
            }
        },
        "window"
    );

    useEventListener(
        "keyup",
        (event) => {
            setPressedKey((key) => (key === event.key ? undefined : key));
        },
        "window"
    );

    useEventListener("blur", () => setPressedKey(undefined), "window");

    return pressedKey === targetKey;
};
