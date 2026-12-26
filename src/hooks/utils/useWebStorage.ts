import { useCallback, useState, useSyncExternalStore } from "react";

import { useEventListener } from "../useEventListener";
import { getWebStorage, readStoredValue, storeValue, type WebStorageKind } from "./storage";

// Hydration must use the same value as the server. Ordinary client mounts read storage immediately.
const subscribe = () => () => undefined;
const onClient = () => true;
const onServer = () => false;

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
    const client = useSyncExternalStore(subscribe, onClient, onServer);
    const [entry, setEntry] = useState(() => ({ kind, key, value: readStoredValue(getWebStorage(kind), key, initial) }));

    const setStoredValue = useCallback(
        (newValue: T) => {
            setEntry((current) => (current.kind === kind && current.key === key ? { kind, key, value: newValue } : current));
            storeValue(getWebStorage(kind), key, newValue);
        },
        [kind, key]
    );

    useEventListener(
        "storage",
        (event) => {
            if ((event.key === key || event.key === null) && event.storageArea === getWebStorage(kind)) {
                setEntry({ kind, key, value: readStoredValue(getWebStorage(kind), key, initial) });
            }
        },
        "window"
    );

    if (entry.key !== key || entry.kind !== kind) {
        setEntry({ kind, key, value: readStoredValue(getWebStorage(kind), key, initial) });
    }

    return [client ? entry.value : initial, setStoredValue] as const;
};
