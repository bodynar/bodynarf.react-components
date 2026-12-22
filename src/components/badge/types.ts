import type { ReactNode } from "react";

import type { BaseElementProps, ElementColor, StylableElement } from "@bbr/types";

/** Badge component props */
export type BadgeProps = BaseElementProps &
    StylableElement & {
        /** The element(s) over which the badge is rendered */
        children: ReactNode;

        /**
         * Numeric value to display.
         * Ignored with `dot`; without `value` and `dot` the indicator is not rendered
         */
        value?: number;

        /**
         * When true, renders a small dot badge (no value displayed).
         * Wins over `value`.
         * @default false
         */
        dot?: boolean;

        /**
         * Maximum value. When `value` exceeds this, displays `{max}+`.
         * Works only with `value`
         * @default 99
         */
        max?: number;

        /**
         * Whether the value `0` is shown.
         * Works only with `value`: with `false` the badge with `value={0}` is not rendered.
         * A dot is rendered whatever the value is
         * @default true
         */
        showZero?: boolean;

        /**
         * Color variant of the badge.
         * @deprecated [Will be removed in v1.18] Since v1.16 — use `style` prop instead.
         * @default ElementColor.Danger
         */
        color?: ElementColor;

        /**
         * Hide the badge entirely: the indicator is not rendered.
         * Useful for toggling visibility without unmounting.
         * @default false
         */
        hidden?: boolean;
    };
