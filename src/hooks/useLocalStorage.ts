import { useState } from "react";

import { getWebStorage, readStoredValue, storeValue } from "./utils/storage";

/**
 * Stores state in localStorage and keeps it in sync.
 * A missing or corrupted record gives the initial value; `setValue(undefined)` removes the record.
 * On the server, where there is no storage, the hook returns the initial value and stores nothing.
 *
 * @template T - Type of the stored value
 * @param key - Storage key
 * @param initial - Initial value
 * @returns A tuple [value, setValue] similar to useState
 *
 * @example
 * const [token, setToken] = useLocalStorage("token", "");
 */
export const useLocalStorage = <T>(key: string, initial: T) => {
    const [value, setValue] = useState<T>(() =>
        readStoredValue(getWebStorage("local"), key, initial)
    );

    const setStoredValue = (newValue: T) => {
        setValue(newValue);
        storeValue(getWebStorage("local"), key, newValue);
    };

    return [value, setStoredValue] as const;
};
