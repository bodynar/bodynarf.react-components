import type { ReactNode } from "react";

import type { BaseElementProps, ElementColor, ElementSize, SizableElement, StylableElement } from "@bbr/types";

/** Wrapper of a stat: the Bulma `box` or nothing */
export type StatWrapper = "box" | "none";

/** Direction of a statistic trend */
export enum StatTrendDirection {
    Up = "up",
    Down = "down",
    Neutral = "neutral"
}

/** Trend indicator attached to a stat */
export type StatTrend = {
    /** Trend label, e.g. "+12%" */
    label: string;

    /** Visual direction */
    direction: StatTrendDirection;
};

/** Stat component props */
export type StatProps = BaseElementProps &
    SizableElement &
    StylableElement & {
        /** Primary numeric or text value */
        value: string | number;

        /** Descriptive label shown below the value */
        label: string;

        /**
         * Icon of the badge: a Bootstrap icon name (without `bi-` prefix)
         * or any React node rendered inside the badge.
         */
        icon?: string | ReactNode;

        /**
         * Accent colour applied to the icon badge.
         * @deprecated [Will be removed in v1.18] Since v1.16 — use `style` prop instead.
         * @default ElementColor.Primary
         */
        color?: ElementColor;

        /** Optional trend badge */
        trend?: StatTrend;

        /**
         * Content rendered before the value: a currency sign, a unit, an icon.
         * Smaller and lighter than the value, follows its color.
         * Works only without `loading`.
         */
        prefix?: ReactNode;

        /**
         * Content rendered after the value: a unit, a percent sign, an icon.
         * Smaller and lighter than the value, follows its color.
         * Works only without `loading`.
         */
        suffix?: ReactNode;

        /**
         * Wrapper of the stat: `box` (the Bulma `box`) or `none`
         * (a bare block without background, shadow and padding).
         * @default "box"
         */
        wrapper?: StatWrapper;

        /**
         * Size of the stat: scales the value, the label, the trend and the icon badge.
         * @default ElementSize.Normal
         */
        size?: ElementSize;

        /**
         * Color of the value (with its `prefix` and `suffix`); without it the value
         * keeps the text color. The icon badge is colored by `style` / `color`.
         * Works only without `loading`.
         */
        valueColor?: ElementColor;

        /**
         * When true, a skeleton placeholder is shown in place of the value
         * (`prefix`, `suffix` and the trend are not rendered) and the root
         * carries `aria-busy="true"`.
         * @default false
         */
        loading?: boolean;
    };
