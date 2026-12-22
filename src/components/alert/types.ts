import type { ReactNode } from "react";

import type { ActionFn } from "@bodynarf/utils";

import type { BaseElementProps, ElementColor, StylableElement } from "@bbr/types";

/** Alert component props */
export type AlertProps = BaseElementProps &
    StylableElement & {
        /** Alert body content */
        children: ReactNode;

        /**
         * Color variant.
         * @deprecated [Will be removed in v1.18] Since v1.16 — use `style` prop instead.
         * @default ElementColor.Info
         */
        color?: ElementColor;

        /**
         * Optional header title displayed above the body.
         * When provided, renders a `.message-header` block.
         */
        header?: string;

        /**
         * Show the close (×) button in the header.
         * The button is rendered only with `header` and `onClose`; set this to `false` to hide it
         * @default true
         */
        closable?: boolean;

        /**
         * Accessible name of the close (×) button.
         * Works only while the button is rendered: `header` and `onClose` are set, `closable` is not
         * turned off. @default "Close"
         */
        closeLabel?: string;

        /**
         * Called without arguments when the close (×) button is clicked.
         * Works only with `header`: the button is rendered only then
         */
        onClose?: ActionFn;
    };
