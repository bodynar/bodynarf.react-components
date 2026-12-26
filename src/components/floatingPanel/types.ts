import type { ReactNode } from "react";

import type { BaseElementProps, EdgeOffsets, FloatPosition, SizableElement } from "@bbr/types";

/**
 * Distance in px between the {@link FloatingPanel} and the viewport edges.
 * One side is applied on each axis: `top` over `bottom`, `left` over `right`.
 * An axis without any value falls back to its default side — `bottom` / `right`.
 */
export type FloatingPanelPosition = EdgeOffsets;

/** Card with any content pinned to the viewport */
export type FloatingPanelProps = BaseElementProps &
    SizableElement & {
        /** Panel content */
        children: ReactNode;

        /**
         * Is the panel visible.
         * A closed panel is not unmounted, so the exit transition is played
         * and the content keeps its state. It leaves the Tab order and the accessibility tree.
         * Opening the panel moves the focus to the first element inside that can take it
         */
        opened: boolean;

        /**
         * Show the close (×) button in the top right corner.
         * Works only with `onClose`: without the handler the button is not rendered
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
         * Stacking order of the panel among the other overlays.
         * Without it every overlay is a step above the ones opened before it; the overlays
         * of the library get `1001` and higher, so a lower value puts the panel under them.
         * @default a step above the overlays opened before
         */
        zIndex?: number;

        /**
         * Accessible label of the close (×) button.
         * Works only with `withCloseButton` and `onClose`.
         * @default "Close"
         */
        closeLabel?: string;

        /**
         * Called when the panel is to be closed: by the close (×) button, which is rendered only
         * when `withCloseButton` is `true` together with this handler, and by the Escape key while
         * the panel is the top overlay — a menu or a dialog opened from the panel takes the key first.
         */
        onClose?: () => void;
    };
