import { useState, useSyncExternalStore } from "react";

type HeldKey = {
    key: string;
    code: string;
    location: number;
};

// Prefer physical identity. A browser may omit the code on one or both events.
const releaseKey = (held: HeldKey[], event: KeyboardEvent): boolean => {
    const index = event.code ? held.findIndex(({ code }) => code === event.code) : -1;
    if (index >= 0) {
        held.splice(index, 1);
        return true;
    }

    const candidates = held.filter(
        ({ code, location }) => (!code || !event.code) && (!location || !event.location || location === event.location)
    );
    const exact = candidates.filter(({ key }) => key === event.key);
    const matches = exact.length ? exact : candidates.filter(({ key }) => key.toLowerCase() === event.key.toLowerCase());
    const released = matches[0];
    if (!released) return false;

    held.splice(held.indexOf(released), 1);
    // An anonymous release of one of two Shift keys leaves one Shift held, of unknown side.
    for (const other of matches.slice(1)) {
        other.code = "";
        other.location = 0;
    }
    return true;
};

const createKeyboard = () => {
    const held: HeldKey[] = [];

    const subscribe = (notify: () => void) => {
        const press = ({ code, key, location, repeat }: KeyboardEvent): void => {
            if (
                repeat ||
                held.some((entry) => (code ? entry.code === code : !entry.code && entry.key === key && entry.location === location))
            )
                return;

            held.push({ code, key, location });
            notify();
        };
        const release = (event: KeyboardEvent): void => {
            if (releaseKey(held, event)) notify();
        };
        const clear = (): void => {
            if (held.length === 0) return;
            held.length = 0;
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
            held.length = 0;
        };
    };

    const has = (key: string): boolean => held.some((entry) => entry.key === key);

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
