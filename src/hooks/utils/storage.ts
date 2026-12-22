import { isNullish, isUndefined } from "@bodynarf/utils";

import { warnInDevelopment } from "@bbr/utils";

/** Kind of the web storage: `localStorage` or `sessionStorage` */
export type WebStorageKind = "local" | "session";

/**
 * Storage instance by kind, or `undefined` when there is none: on the server
 * or when the browser blocks the storage for the page
 *
 * @param kind - `local` or `session`
 */
export const getWebStorage = (kind: WebStorageKind): Storage | undefined => {
    if (typeof window === "undefined") {
        return undefined;
    }

    try {
        return window[`${kind}Storage`];
    } catch {
        return undefined;
    }
};

/**
 * Read a JSON record from the web storage.
 * A missing or corrupted record (for example, written by another version of the application) gives `initial`.
 *
 * @template T - Type of the stored value
 * @param storage - Storage instance or `undefined` when there is none (server side rendering)
 * @param key - Storage key
 * @param initial - Fallback value
 */
export const readStoredValue = <T>(storage: Storage | undefined, key: string, initial: T): T => {
    if (isNullish(storage)) {
        return initial;
    }

    try {
        const record = storage.getItem(key);

        return record === null ? initial : (JSON.parse(record) as T);
    } catch {
        return initial;
    }
};

/**
 * Save a JSON record to the web storage.
 * A value without a JSON form (`undefined`) removes the record instead of storing the string `"undefined"`.
 * When the storage is full or blocked, the value is not saved and a warning is written in development
 *
 * @template T - Type of the stored value
 * @param storage - Storage instance or `undefined` when there is none (server side rendering)
 * @param key - Storage key
 * @param value - Value to store
 */
export const storeValue = <T>(storage: Storage | undefined, key: string, value: T): void => {
    if (isNullish(storage)) {
        return;
    }

    try {
        const record = JSON.stringify(value);

        if (isUndefined(record)) {
            storage.removeItem(key);
        } else {
            storage.setItem(key, record);
        }
    } catch {
        // The storage is full or blocked for the page: the value stays in the state of the component only
        warnInDevelopment(`[Storage] The record "${key}" is not saved: check JSON compatibility, storage access and quota`);
    }
};
