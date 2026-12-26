import { useState, useSyncExternalStore } from "react";

// Keep physical keys separate: two Shift keys have the same key, and a modifier
// or a layout change may alter the character between keydown and keyup.
const createKeyboard = () => {
    const held = new Map<string, string>();

    const subscribe = (notify: () => void) => {
        const press = (event: KeyboardEvent): void => {
            const id = event.code || `key:${event.key}`;
            if (!event.repeat && !held.has(id)) {
                held.set(id, event.key);
                notify();
            }
        };
        const release = (event: KeyboardEvent): void => {
            if (held.delete(event.code || `key:${event.key}`)) {
                notify();
                return;
            }

            // Some keyboards provide a code for only one half of a press.
            if (event.code) {
                if (held.delete(`key:${event.key}`)) notify();
                return;
            }

            let match: string | undefined;
            for (const [id, key] of held) {
                if (key !== event.key) continue;
                if (match !== undefined) return; // Cannot distinguish two physical keys.
                match = id;
            }
            if (match !== undefined && held.delete(match)) notify();
        };
        const clear = (): void => {
            if (held.size === 0) return;
            held.clear();
            notify();
        };
        const onVisibilityChange = (): void => {
            if (document.hidden) clear();
        };

        window.addEventListener("keydown", press, true);
        window.addEventListener("keyup", release, true);
        window.addEventListener("blur", clear);
        window.addEventListener("pagehide", clear);
        document.addEventListener("visibilitychange", onVisibilityChange);

        return () => {
            window.removeEventListener("keydown", press, true);
            window.removeEventListener("keyup", release, true);
            window.removeEventListener("blur", clear);
            window.removeEventListener("pagehide", clear);
            document.removeEventListener("visibilitychange", onVisibilityChange);
            held.clear();
        };
    };

    const has = (key: string): boolean => {
        for (const value of held.values()) {
            if (value === key) return true;
        }
        return false;
    };

    return { subscribe, has };
};

/**
 * Tracks whether a specific keyboard key is currently held down.
 * Tracks keys pressed since mount. Losing focus or hiding the page releases them all until a new press, ignoring auto-repeat.
 *
 * @param targetKey - The `KeyboardEvent.key` value to watch (e.g. `"Enter"`, `"Shift"`)
 * @returns `true` while the key is pressed, `false` otherwise
 *
 * @example
 * const shiftHeld = useKeyPress("Shift");
 */
export const useKeyPress = (targetKey: string): boolean => {
    const [keyboard] = useState(createKeyboard);

    return useSyncExternalStore(
        keyboard.subscribe,
        () => keyboard.has(targetKey),
        () => false
    );
};
