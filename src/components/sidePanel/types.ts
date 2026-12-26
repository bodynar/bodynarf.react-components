import type { ReactNode } from "react";

import type { ActionFn } from "@bodynarf/utils";

import type { BaseElementProps, HorizontalPosition } from "@bbr/types";

/** SidePanel preset width in vw units */
export enum SidePanelSize {
    /** 10vw */
    Small = 10,

    /** 15vw */
    Normal = 15,

    /** 25vw */
    Medium = 25,

    /** 40vw */
    Large = 40
}

/** SidePanel root component props */
export type SidePanelProps = BaseElementProps & {
    /** Panel content (SidePanel.Title, SidePanel.Body) */
    children: ReactNode;

    /**
     * Whether the panel is visible.
     * A closed panel is not unmounted, so the slide-out is played to the end and the content keeps its state;
     * it leaves the Tab order and the accessibility tree.
     */
    isOpen: boolean;

    /**
     * Side from which the panel slides in.
     * @default Left
     */
    position?: HorizontalPosition;

    /**
     * Panel width as a preset size (in vw).
     * The default is the larger of 20vw and 22rem. Every width is capped at the viewport.
     * An explicit customWidth overrides the preset.
     */
    size?: SidePanelSize;

    /**
     * Custom panel width as a CSS value (e.g. `"320px"`, `"20%"`, `"20vw"`).
     * Overrides `size` when provided.
     */
    customWidth?: string;

    /**
     * Close the panel when the overlay background is clicked.
     * Only then the overlay is a button: it closes the panel by Enter and Space once it has the focus.
     * The Tab key stays inside the panel and does not reach the overlay: Escape and the close button
     * are the keyboard way to close the panel
     * @default true
     */
    closeOnOverlayClick?: boolean;

    /**
     * Accessible name of the overlay button and the default accessible label of the close (×) button
     * of `SidePanel.Title`.
     * The overlay is a button only with `closeOnOverlayClick`; the close (×) button is rendered only
     * with `SidePanel.Title` and its `showCloseButton`.
     * @default "Close panel"
     */
    closeLabel?: string;

    /**
     * Accessible name of the panel.
     * Used only when there is no `SidePanel.Title`: otherwise the title names the panel.
     * Without it and without a title the HTML `title` attribute names the panel
     */
    ariaLabel?: string;

    /**
     * Close handler.
     * Called by the close (×) button of `SidePanel.Title`, by the overlay click (see `closeOnOverlayClick`)
     * and by the Escape key. The key closes only the top layer: a menu or a dialog opened from
     * the panel takes it first.
     */
    onClose: ActionFn;
};

/** SidePanel.Title sub-component props */
export type SidePanelTitleProps = BaseElementProps & {
    /**
     * Title content.
     * Also the accessible name of the panel
     */
    children: ReactNode;

    /**
     * Show the built-in close (×) button.
     * @default true
     */
    showCloseButton?: boolean;

    /**
     * Accessible label of the close button.
     * Without it the `closeLabel` of the panel is used.
     */
    closeLabel?: string;
};

/** SidePanel.Body sub-component props */
export type SidePanelBodyProps = BaseElementProps & {
    /** Body content */
    children: ReactNode;
};
