import type { ReactNode } from "react";

import type { ActionFn } from "@bodynarf/utils";

import type { BaseElementProps, ElementColor, HorizontalPosition, StylableElement } from "@bbr/types";

/** Toast / Notification component props */
export type ToastProps = BaseElementProps &
    StylableElement & {
        /** Toast message content */
        children: ReactNode;

        /**
         * Color variant.
         * @deprecated [Will be removed in v1.18] Since v1.16 — use `style` prop instead.
         * @default ElementColor.Default
         */
        color?: ElementColor;

        /**
         * Show the close (×) button.
         * Works only with `onClose`: without the handler the button is not rendered
         * @default true
         */
        closable?: boolean;

        /**
         * Accessible name of the close (×) button.
         * Works only with `closable` (default `true`) and `onClose`
         * @default "Close"
         */
        closeLabel?: string;

        /**
         * Horizontal position of the toast on screen.
         * Applied only when `fixed` is `true`.
         * @default HorizontalPosition.Right
         */
        position?: HorizontalPosition;

        /**
         * Render toast in a fixed position overlay (top corner of viewport).
         * The toasts of one corner do not stack: every `fixed` toast gets a container of its own at the same
         * place, so two of them overlap. To show several messages one under another, use `NotificationContainer`
         * with `useNotification`
         * @default false
         */
        fixed?: boolean;

        /**
         * Auto-close delay in milliseconds.
         * When set, calls `onClose` automatically after the specified duration.
         * Requires `onClose` to actually hide the toast (the parent controls visibility).
         */
        autoClose?: number;

        /**
         * Called without arguments when the close (×) button is clicked and when the `autoClose` delay
         * passes. The parent controls visibility: hide the toast in this handler.
         * The close (×) button is rendered only when the handler is given
         */
        onClose?: ActionFn;
    };
