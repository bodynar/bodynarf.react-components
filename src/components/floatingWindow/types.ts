import { ReactNode } from "react";

import { ActionFn } from "@bodynarf/utils";

import { BaseElementProps, EdgeOffsets } from "@bbr/types";

/**
 * Axis the {@link FloatingWindow} can be dragged along.
 */
export type FloatingWindowAxis = "x" | "y";

/**
 * Initial position of the {@link FloatingWindow}, in px from the viewport edges.
 * `top` / `left` take precedence over `bottom` / `right`;
 * an axis without any value starts at the viewport edge
 */
export type FloatingWindowPosition = EdgeOffsets;

/**
 * Draggable window pinned to the viewport.
 * The window is rendered at the end of `body`, like every overlay of the library: it is not clipped
 * by the containers around its place in the tree and does not depend on their `transform`
 */
export type FloatingWindowProps =
    & BaseElementProps
    & {
        /**
         * Window content.
         * Without the `FloatingWindow.Header` slot the default header is rendered: the `title` and the close button.
         * Content outside the `FloatingWindow.Body` slot is wrapped into the body only as long as the window
         * has no `Body` slot at all: with one, every piece of content is rendered as it is.
         * The slots are also found when they are nested into other elements.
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
         * @default "Close"
         */
        closeLabel?: string;

        /**
         * Can the window be dragged.
         * @default true
         */
        enabled?: boolean;

        /**
         * Stacking order of the window among the other overlays: the one with the greater value is drawn on top.
         * Without it every overlay is a step above the ones opened before it; the overlays
         * of the library get `1001` and higher, so the window by default stays under them.
         * @default 111
         */
        index?: number;

        /**
         * Width of the window; a number is taken in px, a string is any CSS value.
         * @default 20rem
         */
        width?: number | string;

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
         * Close (×) button click handler. It is also called by the Escape key while the window is the top overlay —
         * a menu or a dialog opened from the window takes the key first. Without the handler the window
         * does not react to the key.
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
