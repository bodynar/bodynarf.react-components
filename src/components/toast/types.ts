import { ReactNode } from "react";

import { ActionFn } from "@bodynarf/utils";

import { BaseElementProps, ElementColor, ElementFloatPosition, StylableElement } from "@bbr/types";

/** Toast / Notification component props */
export type ToastProps =
    & BaseElementProps
    & StylableElement
    & {
        /** Toast message content */
        children: ReactNode;

        /**
         * Color variant.
         * @deprecated [Will be removed in v1.18] Use `style` prop instead.
         * @default ElementColor.Default
         */
        color?: ElementColor;

        /**
         * Show close (delete) button.
         * @default true
         */
        closable?: boolean;

        /**
         * Accessible name of the close (×) button.
         * Works only with `closable` (default `true`): the button is rendered only then
         * @default "Close"
         */
        closeLabel?: string;

        /**
         * Horizontal position of the toast on screen.
         * Applied only when `fixed` is `true`.
         * @default ElementFloatPosition.Right
         */
        position?: ElementFloatPosition;

        /**
         * Render toast in a fixed position overlay (top corner of viewport).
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
         * passes. The parent controls visibility: hide the toast in this handler
         */
        onClose?: ActionFn;
    };
