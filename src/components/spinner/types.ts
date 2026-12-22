import type { ReactNode } from "react";

import type { BaseElementProps, ElementColor, SizableElement } from "@bbr/types";

/** Spinner component props */
export type SpinnerProps = BaseElementProps &
    SizableElement & {
        /**
         * Custom content rendered in place of the spinning circle.
         * Works with and without `overlay`: `size` sets the font size of the content,
         * `style` (or `color`) sets its text color.
         */
        children?: ReactNode;

        /**
         * Color variant.
         * @deprecated [Will be removed in v1.18] Since v1.16 — use `style` prop instead.
         * @default ElementColor.Primary
         */
        color?: Exclude<ElementColor, ElementColor.Default>;

        /**
         * Color variant.
         * @default ElementColor.Primary
         */
        style?: Exclude<ElementColor, ElementColor.Default>;

        /**
         * When true, the spinner is absolutely positioned and fills its
         * nearest `position: relative` ancestor, centering itself within it.
         * Useful to overlay a loading state on a card / panel / table.
         * @default false
         */
        overlay?: boolean;

        /**
         * When false, the component renders nothing.
         * Works with and without `overlay`: lets the spinner stay mounted
         * instead of being toggled with a conditional render.
         * @default true
         */
        visible?: boolean;

        /**
         * Stack order of the overlay (the CSS `z-index`).
         * Works only with `overlay`.
         * @default 10
         */
        zIndex?: number;

        /**
         * Accessible label for the spinner status element.
         * @default "Loading"
         */
        loadingLabel?: string;
    };
