import { useCallback, useState } from "react";

import { useEventListener } from "../useEventListener";
import { getWebStorage, readStoredValue, storeValue, type WebStorageKind } from "./storage";

/**
 * State that is stored in the `local` or the `session` web storage: the base of `useLocalStorage` and `useSessionStorage`
 * A change of the record announced by a `storage` event (another tab of the application writes to the `local` storage)
 * is picked up from the storage
 *
 * @template T - Type of the stored value
 * @param kind - `local` or `session`
 * @param key - Storage key
 * @param initial - Initial / fallback value
 */
export const useWebStorage = <T>(kind: WebStorageKind, key: string, initial: T) => {
    const [value, setValue] = useState<T>(() => readStoredValue(getWebStorage(kind), key, initial));

    const setStoredValue = useCallback(
        (newValue: T) => {
            setValue(newValue);
            storeValue(getWebStorage(kind), key, newValue);
        },
        [kind, key]
    );

    useEventListener(
        "storage",
        (event) => {
            if (event.key === key && event.storageArea === getWebStorage(kind)) {
                setValue(readStoredValue(getWebStorage(kind), key, initial));
            }
        },
        "window"
    );

    return [value, setStoredValue] as const;
};
