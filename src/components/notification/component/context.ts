import { createContext, useContext } from "react";

import type { AddNotificationOptions, NotificationItem } from "../types";

/** Context value for the notification system */
export type NotificationContextValue = {
    /** All current notification items (read by container) */
    items: NotificationItem[];

    /**
     * Adds a notification and returns its generated `id`.
     * Called with the options of the entry: `content`, `style`, `autoClose`, `closable`, `dismissLabel`
     */
    add: (options: AddNotificationOptions) => string;

    /** Called with the `id` of the notification to remove */
    remove: (id: string) => void;

    /** Called without arguments; removes every notification */
    clear: () => void;
};

/** Context for the notification system */
export const NotificationContext = createContext<NotificationContextValue | null>(null);

/** Access the notification system. Must be used inside a `<NotificationProvider>`. */
export const useNotification = (): Omit<NotificationContextValue, "items"> => {
    const ctx = useContext(NotificationContext);

    if (ctx === null) {
        throw new Error("useNotification must be used inside <NotificationProvider>");
    }

    const { add, remove, clear } = ctx;

    return { add, remove, clear };
};
