import type { ReactNode } from "react";

import type { ActionFn } from "@bodynarf/utils";

import type { BaseElementProps, SizableElement } from "@bbr/types";
import type { ButtonProps } from "@bbr/components/button";

/** Modal window component props */
export type ModalWrapperProps = BaseElementProps &
    SizableElement & {
        /**
         * Modal window content.
         * Plain content (legacy API) is wrapped into the body, with the header and the footer
         * built from `title`, `actions` and the button flags.
         * Any of the sub-components `ModalWrapper.Header`, `ModalWrapper.Body` and `ModalWrapper.Footer`
         * turns the plain layout off: the slots structure the content themselves, and the children
         * placed outside them are shown in the body — inside `ModalWrapper.Body` when there is one,
         * otherwise in a body of their own.
         * A slot among the direct children is recognized at once, a nested one — inside a wrapper
         * component — reports itself through the context; with such a slot the children are rendered as is
         */
        children: ReactNode;

        /**
         * Action buttons rendered in the footer below the content.
         * Works only with plain content: with `ModalWrapper.Header`, `ModalWrapper.Body` or
         * `ModalWrapper.Footer` among the children the buttons are ignored.
         * @default []
         */
        actions?: Array<ButtonProps>;

        /**
         * Title rendered in the header above the content and kept as the accessible name of the modal.
         * Works only with plain content: with `ModalWrapper.Header` among the children it is not rendered.
         * Without it the header is still rendered while `showCloseButton` or `showMaximizeButton` is on
         */
        title?: string;

        /**
         * Show the built-in close (×) button.
         * With plain content the button is in the header above the content; the header is rendered
         * for it even without `title`. With the sub-components the button is rendered inside
         * `ModalWrapper.Header`; without the slot there is no button.
         * The button is also the accessible name of the backdrop.
         * @default true
         */
        showCloseButton?: boolean;

        /**
         * Show the maximize / restore button next to the close button.
         * With plain content the button is in the header above the content; with the sub-components
         * it is rendered inside `ModalWrapper.Header` — without the slot it is not rendered.
         * @default false
         */
        showMaximizeButton?: boolean;

        /**
         * Close the modal when the backdrop is clicked.
         * @default true
         */
        closeOnBackgroundClick?: boolean;

        /**
         * Close the modal by the Escape key.
         * The key closes only the top layer: a menu or a dialog opened from the modal takes it first.
         * @default true
         */
        closeOnEscape?: boolean;

        /**
         * Accessible name of the close (×) button and of the backdrop when it closes the modal.
         * @default "Close"
         */
        closeLabel?: string;

        /**
         * Title text of the maximize button when the modal is in normal state.
         * @default "Maximize"
         */
        maximizeLabel?: string;

        /**
         * Title text of the maximize button when the modal is maximized.
         * @default "Restore"
         */
        restoreLabel?: string;

        /**
         * Accessible name of the modal.
         * Used only when there is no `title` and no `ModalWrapper.Header`: otherwise the header names the modal
         */
        ariaLabel?: string;

        /**
         * Close handler.
         * Called by the close (×) button, by the backdrop click (see `closeOnBackgroundClick`)
         * and by the Escape key (see `closeOnEscape`).
         * The Tab key stays inside the modal while it is open; after it closes the focus returns
         * to the element that had it before the modal opened
         */
        onCloseClick: ActionFn;

        /**
         * Handler for the Enter key press.
         * The key reaches the handler only while the modal is the top layer and only when it is pressed
         * outside a field and a button: a text field takes Enter for its value, a button for its own click.
         * If not provided - Enter key will not be handled
         */
        onEnterPress?: ActionFn;
    };

/** ModalWrapper.Header sub-component props */
export type ModalWrapperHeaderProps = BaseElementProps & {
    /**
     * Header content — title text, custom buttons, etc.
     * The close and maximize buttons of the modal are rendered at the end of the content
     */
    children: ReactNode;
};

/** ModalWrapper.Body sub-component props */
export type ModalWrapperBodyProps = BaseElementProps & {
    /** Body content */
    children: ReactNode;
};

/** ModalWrapper.Footer sub-component props */
export type ModalWrapperFooterProps = BaseElementProps & {
    /**
     * Footer content — action buttons, etc.
     * When the slot is present, the `actions` of the modal are not rendered
     */
    children: ReactNode;
};
