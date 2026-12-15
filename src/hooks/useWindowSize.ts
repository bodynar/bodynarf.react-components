import { useSyncExternalStore } from "react";

import { isNotNullish } from "@bodynarf/utils";

/** Window dimensions returned by {@link useWindowSize} */
export type WindowSize = {
    /** Current viewport width in pixels */
    width: number;

    /** Current viewport height in pixels */
    height: number;
};

const serverSize: WindowSize = { width: 0, height: 0 };

let cachedSize: WindowSize | undefined;

// The snapshot is read on every render: it is recreated only when the size has really changed
const getSize = (): WindowSize => {
    const width = window.innerWidth;
    const height = window.innerHeight;

    if (isNotNullish(cachedSize) && cachedSize.width === width && cachedSize.height === height) {
        return cachedSize;
    }

    cachedSize = { width, height };

    return cachedSize;
};

const subscribe = (onStoreChange: () => void): (() => void) => {
    window.addEventListener("resize", onStoreChange);

    return () => window.removeEventListener("resize", onStoreChange);
};

/**
 * Reactively tracks the browser window dimensions.
 * Updates on every `resize` event.
 * On the server, where there is no window, the size is `0 × 0`.
 *
 * @returns `{ width, height }` of the current viewport
 *
 * @example
 * const { width } = useWindowSize();
 */
export const useWindowSize = (): WindowSize =>
    useSyncExternalStore(subscribe, getSize, () => serverSize);
