import { ReactNode } from "react";

import { ActionFn } from "@bodynarf/utils";

import { BaseElementProps } from "@bbr/types";

/**
 * Axis the {@link FloatingWindow} can be dragged along.
 */
export type FloatingWindowAxis = "x" | "y";

/**
 * Initial position of the {@link FloatingWindow}, in px from the viewport edges.
 * `top` / `left` take precedence over `bottom` / `right`;
 * an axis without any value starts at the viewport edge.
 */
export type FloatingWindowPosition = {
    /** Distance from the top viewport edge */
    top?: number;

    /** Distance from the left viewport edge */
    left?: number;

    /** Distance from the bottom viewport edge */
    bottom?: number;

    /** Distance from the right viewport edge */
    right?: number;
};

/** Draggable window pinned to the viewport */
export type FloatingWindowProps =
    & BaseElementProps
    & {
        /** Window content */
        children: ReactNode;

        /** Title rendered in the header; also the accessible name of the window */
        title: string;

        /**
         * Axis to drag along.
         * Unset — both axes.
         */
        axis?: FloatingWindowAxis;

        /**
         * Accessible label for the close (×) button.
         * @default "close"
         */
        closeLabel?: string;

        /**
         * Can the window be dragged.
         * @default true
         */
        enabled?: boolean;

        /**
         * Stacking order of the window (CSS `z-index`): the window with the greater value is drawn on top.
         * @default 111
         */
        index?: number;

        /**
         * Initial position. Applied once, when the window is mounted.
         * @default top-left corner of the viewport
         */
        initialPosition?: FloatingWindowPosition;

        /**
         * Gap between the window and the viewport edges when `constrainToViewport` is `true`.
         * @default 0
         */
        constrainOffset?: number;

        /**
         * Keep the window inside the viewport.
         * @default true
         */
        constrainToViewport?: boolean;

        /**
         * CSS selector of the drag handle elements inside the window.
         * A custom handle is styled by the consumer: `cursor: grab`, `touch-action: none`.
         * @default the window header
         */
        dragHandleSelector?: string;

        /**
         * CSS selector of the elements that must not start a drag.
         * Interactive elements (`button`, `a`, inputs, etc.) never start a drag.
         */
        excludeDragHandleSelector?: string;

        /**
         * Close (×) button click handler.
         * The button is rendered only when the handler is provided.
         */
        onClose?: ActionFn;
    };
