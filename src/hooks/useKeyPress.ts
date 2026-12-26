import { useState, useSyncExternalStore } from "react";

type HeldKey = {
    key: string;
    code: string;
    location: number;
};

const unknownLocation = -1;
const standardLocation = 0;
const sidedModifiers = new Set(["Shift", "Control", "Alt", "Meta"]);

// Location zero means the standard keyboard. Only sided modifiers can also report an unknown side.
const sameLocation = (held: HeldKey, event: KeyboardEvent): boolean =>
    held.location === event.location ||
    held.location === unknownLocation ||
    ((held.location === standardLocation || event.location === standardLocation) && sidedModifiers.has(held.key));

// Prefer physical identity. A browser may omit the code on one or both events.
const releaseKey = (held: HeldKey[], event: KeyboardEvent): boolean => {
    const index = event.code ? held.findIndex(({ code }) => code === event.code) : -1;
    if (index >= 0) {
        held.splice(index, 1);
        return true;
    }

    const candidates = held.filter((entry) => (!entry.code || !event.code) && sameLocation(entry, event));
    const exact = candidates.filter(({ key }) => key === event.key);
    // Shift can change the case between keydown and keyup when physical codes are missing.
    const matches = exact.length ? exact : candidates.filter(({ key }) => key.toLowerCase() === event.key.toLowerCase());
    const released = matches[0];
    if (!released) return false;

    held.splice(held.indexOf(released), 1);
    // An anonymous release of one of two Shift keys leaves one Shift held, of unknown side.
    for (const other of matches.slice(1)) {
        other.code = "";
        other.location = unknownLocation;
    }
    return true;
};

const createKeyboard = () => {
    const held: HeldKey[] = [];

    const subscribe = (notify: () => void) => {
        const press = ({ code, key, location, repeat }: KeyboardEvent): void => {
            if (repeat || (code && held.some((entry) => entry.code === code))) return;

            // Some keyboards supply a code only on one of two keydowns for the same key.
            const existing = held.find((entry) => (!code || !entry.code) && entry.key === key && entry.location === location);
            if (existing) {
                if (code) existing.code = code;
                return;
            }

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
 * Tracks a held key by its exact, case-sensitive `KeyboardEvent.key` at keydown.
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
