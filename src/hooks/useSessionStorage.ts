import { useWebStorage } from "./utils/useWebStorage";

/**
 * Stores state in `sessionStorage` and keeps it in sync.
 * Mirrors the API of `useLocalStorage`.
 * A missing or corrupted record gives the initial value; `setValue(undefined)` removes the record.
 * Use JSON-compatible values. Failed writes stay in memory until the key changes or the hook unmounts.
 * A new key reads its own record. A storage clear event restores the initial value.
 * Server rendering and hydration use the initial value before applying the browser record.
 *
 * @template T - Type of the stored value
 * @param key - Storage key
 * @param initial - Initial / fallback value
 * @returns A tuple `[value, setValue]` similar to `useState`
 *
 * @example
 * const [step, setStep] = useSessionStorage("wizard-step", 0);
 */
export const useSessionStorage = <T>(key: string, initial: T) => useWebStorage<T>("session", key, initial);
