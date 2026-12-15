import { ReactNode } from "react";

import { ActionFn } from "@bodynarf/utils";

import { BaseElementProps, SizableElement } from "@bbr/types";
import { ButtonProps } from "@bbr/components/button";

/** Modal window component props */
export type ModalWrapperProps =
    & BaseElementProps
    & SizableElement
    & {
        /**
         * Modal window content.
         * Can be plain `ReactNode` (legacy) or a combination of
         * `ModalWrapper.Header`, `ModalWrapper.Body` and `ModalWrapper.Footer` sub-components.
         * Any of the sub-components turns the plain layout off: the slots structure the content themselves,
         * and the children placed outside them are shown in the body — inside `ModalWrapper.Body`
         * when there is one, otherwise in a body of their own.
         */
        children: ReactNode;

        /**
         * Action buttons rendered in the footer (legacy API).
         * Ignored when `ModalWrapper.Footer` sub-component is present.
         * @default []
         */
        actions?: Array<ButtonProps>;

        /**
         * Modal window title rendered in the header (legacy API).
         * Ignored when `ModalWrapper.Header` sub-component is present.
         * If not provided and no sub-component header - header section is hidden.
         */
        title?: string;

        /**
         * Show the built-in close (×) button in the header.
         * @default true
         */
        showCloseButton?: boolean;

        /**
         * Show the maximize / restore button next to the close button.
         * @default false
         */
        showMaximizeButton?: boolean;

        /**
         * Close modal when clicking on background overlay.
         * @default true
         */
        closeOnBackgroundClick?: boolean;

        /**
         * Close modal on Escape key press.
         * @default true
         */
        closeOnEscape?: boolean;

        /**
         * Accessible label for the close button.
         * @default "close"
         */
        closeLabel?: string;

        /**
         * Title text for the maximize button when the modal is in normal state.
         * @default "Maximize"
         */
        maximizeLabel?: string;

        /**
         * Title text for the maximize button when the modal is maximized.
         * @default "Restore"
         */
        restoreLabel?: string;

        /** Close button click handler */
        onCloseClick: ActionFn;

        /**
         * Handler for Enter key press.
         * Not called when the key is pressed on a field or on a button: a text field takes Enter
         * for its value, a button for its own click.
         * If not provided - Enter key will not be handled
         */
        onEnterPress?: ActionFn;
    };

/** ModalWrapper.Header sub-component props */
export type ModalWrapperHeaderProps = BaseElementProps & {
    /** Header content — title text, custom buttons, etc. */
    children: ReactNode;
};

/** ModalWrapper.Body sub-component props */
export type ModalWrapperBodyProps = BaseElementProps & {
    /** Body content */
    children: ReactNode;
};

/** ModalWrapper.Footer sub-component props */
export type ModalWrapperFooterProps = BaseElementProps & {
    /** Footer content — action buttons, etc. */
    children: ReactNode;
};
