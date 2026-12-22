import type { BaseElementProps, DisableableElement, ElementColor, ElementSize, StylableElement } from "@bbr/types";

/** A single option in the segmented control */
export type SegmentedOption<T extends string = string> = {
    /** Option value — must be unique */
    value: T;

    /** Display label. An empty label makes the accessible name of the segment fall back to `value` */
    label: string;

    /** Bootstrap icon name (without `bi-` prefix) */
    icon?: string;

    /** Whether this option is disabled */
    disabled?: boolean;
};

/** SegmentedControl component props */
export type SegmentedControlProps<T extends string = string> = BaseElementProps &
    DisableableElement &
    StylableElement & {
        /** Available options */
        options: SegmentedOption<T>[];

        /** Currently selected value */
        value: T;

        /**
         * Size variant.
         * @default ElementSize.Normal
         */
        size?: ElementSize.Small | ElementSize.Normal | ElementSize.Medium | ElementSize.Large;

        /**
         * Accent colour applied to the active segment.
         * @deprecated [Will be removed in v1.18] Since v1.16 — use `style` prop instead.
         * @default ElementColor.Primary
         */
        color?: ElementColor;

        /**
         * Stretch to fill the full container width.
         * @default false
         */
        fullWidth?: boolean;

        /**
         * Accessible name of the group: without it a screen reader announces the segments without a common name
         */
        ariaLabel?: string;

        /**
         * Selection change handler.
         * Receives the value of the selected option: by a click or by the arrows moving the focus to a segment
         */
        onChange: (value: T) => void;
    };
