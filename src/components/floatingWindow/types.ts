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
        /**
         * Window content.
         * Without the `FloatingWindow.Header` slot the default header is rendered: the `title` and the close button.
         * Content outside the `FloatingWindow.Body` slot is wrapped into the body.
         */
        children: ReactNode;

        /**
         * Title of the window: rendered in the default header and kept as its accessible name.
         * With the `FloatingWindow.Header` slot it is not rendered — it only names the window for screen readers.
         */
        title: string;

        /**
         * Axis to drag along.
         * Unset — both axes.
         */
        axis?: FloatingWindowAxis;

        /**
         * Accessible label for the close (×) button: the one of the default header and the `FloatingWindow.Close` part.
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
         * The default header renders the button only when the handler is provided.
         * In a custom `FloatingWindow.Header` the window adds nothing — render `FloatingWindow.Close` for the button.
         */
        onClose?: ActionFn;
    };

/**
 * Props for the {@link FloatingWindow.Header} slot — replaces the default header with the `title` and the close button.
 * A plain `header` element without the `Card` markup: the content and the look are set by the consumer
 * (the Bulma `card-header` class gives it the look of the default one).
 * The header is the drag handle unless `dragHandleSelector` is passed.
 */
export type FloatingWindowHeaderProps = BaseElementProps & {
    /** Header content */
    children: ReactNode;
};

/**
 * Props for the {@link FloatingWindow.Body} slot — the window content.
 * Without the slot everything but the header is wrapped into the body.
 */
export type FloatingWindowBodyProps = BaseElementProps & {
    /** Body content */
    children: ReactNode;
};

/**
 * Props for the {@link FloatingWindow.Close} part — the close button of the window, the Bulma `delete` by default.
 * Takes the handler and the accessible label from the window (`onClose`, `closeLabel`); renders nothing without `onClose`.
 * Must be used inside a `FloatingWindow`.
 */
export type FloatingWindowCloseProps = BaseElementProps & {
    /**
     * Class names of the button; they replace the default `delete`.
     * @default "delete"
     */
    className?: string;
};
