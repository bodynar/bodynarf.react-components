import { useState } from "react";

import { readStoredValue, storeValue } from "./utils/storage";

const getStorage = (): Storage | undefined =>
    typeof window === "undefined" ? undefined : window.localStorage;

/**
 * Stores state in localStorage and keeps it in sync.
 * A missing or corrupted record gives the initial value; `setValue(undefined)` removes the record.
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
        readStoredValue(getStorage(), key, initial)
    );

    const setStoredValue = (newValue: T) => {
        setValue(newValue);
        storeValue(getStorage(), key, newValue);
    };

    return [value, setStoredValue] as const;
};
