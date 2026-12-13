import { ReactNode } from "react";

import { BaseElementProps, FloatPosition, SizableElement } from "@bbr/types";

/**
 * Distance in px between the {@link FloatingPanel} and the viewport edges.
 * One side is applied on each axis: `top` over `bottom`, `left` over `right`.
 * An axis without any value falls back to its default side — `bottom` / `right`.
 */
export type FloatingPanelPosition = {
    /** Distance from the top viewport edge */
    top?: number;

    /** Distance from the left viewport edge */
    left?: number;

    /** Distance from the bottom viewport edge */
    bottom?: number;

    /** Distance from the right viewport edge */
    right?: number;
};

/** Card with any content pinned to the viewport */
export type FloatingPanelProps =
    & BaseElementProps
    & SizableElement
    & {
        /** Panel content */
        children: ReactNode;

        /**
         * Is the panel visible.
         * A closed panel is not unmounted, so the exit transition is played
         * and the content keeps its state.
         */
        opened: boolean;

        /**
         * Show the close (×) button in the top right corner.
         * @default false
         */
        withCloseButton?: boolean;

        /**
         * Where the panel is pinned.
         * A corner name puts the panel `1.5rem` from both edges of the corner;
         * an object sets the distances in px — a side without a value is `1.5rem` away from its edge.
         * @default 1.5rem from the bottom and the right edges
         */
        position?: FloatingPanelPosition | FloatPosition;

        /**
         * Stacking order (CSS `z-index`).
         * @default 100
         */
        zIndex?: number;

        /**
         * Accessible label of the close (×) button.
         * Works only with `withCloseButton`.
         * @default "close"
         */
        closeLabel?: string;

        /**
         * Close (×) button click handler.
         * The button is rendered only when `withCloseButton` is `true`.
         */
        onClose?: () => void;
    };
