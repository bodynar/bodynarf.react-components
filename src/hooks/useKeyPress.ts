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
    // A watched key can still be down when the caller switches back from another key.
    const [pressedKeys, setPressedKeys] = useState<ReadonlySet<string>>(() => new Set());

    useEventListener(
        "keydown",
        (event) => {
            if (event.key === targetKey) {
                setPressedKeys((keys) => (keys.has(event.key) ? keys : new Set(keys).add(event.key)));
            }
        },
        "window"
    );

    useEventListener(
        "keyup",
        (event) => {
            setPressedKeys((keys) => {
                if (!keys.has(event.key)) {
                    return keys;
                }

                const next = new Set(keys);
                next.delete(event.key);

                return next;
            });
        },
        "window"
    );

    useEventListener("blur", () => setPressedKeys((keys) => (keys.size > 0 ? new Set<string>() : keys)), "window");

    return pressedKeys.has(targetKey);
};
