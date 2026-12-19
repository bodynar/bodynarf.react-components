import type { ReactNode } from "react";

import type { BaseElementProps, FloatPosition, SizableElement } from "@bbr/types";
import type { ButtonProps } from "@bbr/components/button";

/**
 * Screen edge where the {@link ActionBarProps} panel is pinned.
 * Extends {@link FloatPosition} with the centered `bottom` / `top` options,
 * as an action panel typically sits in the middle of a screen edge.
 */
export type ActionBarPosition = FloatPosition | "bottom" /** bottom edge, centered */ | "top"; /** top edge, centered */

/**
 * Single action rendered inside the {@link ActionBarProps} as a `Button`.
 * At least one of `caption` / `icon` must be provided.
 */
export type ActionBarAction = Pick<ButtonProps, "caption" | "icon" | "disabled" | "title" | "onClick"> &
    Partial<Pick<ButtonProps, "style">>;

/** Floating action bar props. */
export type ActionBarProps = BaseElementProps &
    SizableElement & {
        /**
         * Is the panel visible.
         * A hidden panel is not unmounted, so the exit transition is played; it is `inert`
         * and `visibility: hidden`, so its buttons are out of the Tab order and the accessibility tree.
         */
        open: boolean;

        /** Actions displayed after the separator. */
        actions: ActionBarAction[];

        /** Left part of the panel, e.g. `5 items selected`. */
        content?: ReactNode;

        /**
         * Show the close (×) button.
         * Works only with `onClose`: without the handler the button is not rendered
         * @default true
         */
        closable?: boolean;

        /**
         * Title of the close (×) button.
         * Works only with `closable` (the default) and `onClose`
         * @default "Close"
         */
        closeLabel?: string;

        /** Screen edge to pin the panel to. Defaults to `bottom`. */
        position?: ActionBarPosition;

        /**
         * Called without arguments when the close (×) button is clicked.
         * The button is rendered only when `closable` is `true` (the default) and this handler is given
         */
        onClose?: () => void;
    };
