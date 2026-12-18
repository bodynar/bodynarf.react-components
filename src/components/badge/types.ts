import type { ReactNode } from "react";

import type { BaseElementProps, ElementColor, StylableElement } from "@bbr/types";

/** Badge component props */
export type BadgeProps = BaseElementProps &
    StylableElement & {
        /** The element(s) over which the badge is rendered */
        children: ReactNode;

        /**
         * Numeric value to display.
         * Mutually exclusive with `dot`. Without either of them an empty pill is rendered
         */
        value?: number;

        /**
         * When true, renders a small dot badge (no value displayed).
         * Mutually exclusive with `value`.
         * @default false
         */
        dot?: boolean;

        /**
         * Maximum value. When `value` exceeds this, displays `{max}+`.
         * @default 99
         */
        max?: number;

        /**
         * Color variant of the badge.
         * @deprecated [Will be removed in v1.18] Use `style` prop instead.
         * @default ElementColor.Danger
         */
        color?: ElementColor;

        /**
         * Hide the badge entirely.
         * Useful for toggling visibility without unmounting.
         * @default false
         */
        hidden?: boolean;
    };
