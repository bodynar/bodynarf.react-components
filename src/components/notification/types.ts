import { ReactNode } from "react";

import { ElementColor, ElementPosition, StylableElement } from "@bbr/types";

/** A single notification entry */
export type NotificationItem =
    & StylableElement
    & {
        /** Unique identifier (auto-generated when using `useNotification`) */
        id: string;

        /** Notification content */
        content: ReactNode;

        /**
         * Color variant.
         * @deprecated [Will be removed in v1.18] Use `style` prop instead.
         * @default ElementColor.Default
         */
        color?: ElementColor;

        /**
         * Auto-close delay in milliseconds.
         * When omitted the notification stays until manually dismissed.
         */
        autoClose?: number;

        /**
         * Show the close button.
         * @default true
         */
        closable?: boolean;

        /**
         * Accessible name of the dismiss (×) button.
         * Works only with `closable` (default `true`): the button is rendered only then @default "Dismiss"
         */
        dismissLabel?: string;
    };

/** Options for adding a notification */
export type AddNotificationOptions = Omit<NotificationItem, "id">;

/** NotificationContainer component props */
export type NotificationContainerProps = {
    /**
     * Horizontal position of the stack on screen.
     * @default ElementPosition.Right
     */
    position?: ElementPosition;

    /**
     * Maximum number of notifications visible at once.
     * Older notifications are removed when the limit is exceeded.
     * @default 5
     */
    maxVisible?: number;
};
