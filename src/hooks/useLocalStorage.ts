import { useWebStorage } from "./utils/useWebStorage";

/**
 * Stores state in localStorage and keeps it in sync.
 * A missing or corrupted record gives the initial value; `setValue(undefined)` removes the record.
 * A record changed in another tab of the application is picked up from there.
 * Use JSON-compatible values. Failed writes stay in memory until the key changes or the hook unmounts.
 * A new key reads its own record. A storage clear event restores the initial value.
 * Server rendering and hydration use the initial value before applying the browser record.
 *
 * @template T - Type of the stored value
 * @param key - Storage key
 * @param initial - Initial value
 * @returns A tuple [value, setValue] similar to useState
 *
 * @example
 * const [token, setToken] = useLocalStorage("token", "");
 */
export const useLocalStorage = <T>(key: string, initial: T) => useWebStorage<T>("local", key, initial);
