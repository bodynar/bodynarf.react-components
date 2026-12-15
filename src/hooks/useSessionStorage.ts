import { useState } from "react";

import { readStoredValue, storeValue } from "./utils/storage";

/**
 * Stores state in `sessionStorage` and keeps it in sync.
 * Mirrors the API of `useLocalStorage`.
 * A missing or corrupted record gives the initial value; `setValue(undefined)` removes the record.
 *
 * @template T - Type of the stored value
 * @param key - Storage key
 * @param initial - Initial / fallback value
 * @returns A tuple `[value, setValue]` similar to `useState`
 *
 * @example
 * const [step, setStep] = useSessionStorage("wizard-step", 0);
 */
export const useSessionStorage = <T>(key: string, initial: T) => {
    const [value, setValue] = useState<T>(() =>
        readStoredValue(sessionStorage, key, initial)
    );

    const setStoredValue = (newValue: T) => {
        setValue(newValue);
        storeValue(sessionStorage, key, newValue);
    };

    return [value, setStoredValue] as const;
};
