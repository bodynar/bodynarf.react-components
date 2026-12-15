import { createContext, ReactNode, useContext } from "react";

import { ActionFn } from "@bodynarf/utils";

/** Part of the content that the modal recognizes among its children */
export type ModalWrapperSlot =
    /** The header with the close and maximize buttons */
    | "header"
    /** The scrollable body */
    | "body"
    /** The footer that replaces the `actions` */
    | "footer";

/** Internal context value shared between ModalWrapper and its sub-components */
export type ModalWrapperContextValue = {
    /**
     * Close and maximize buttons of the header.
     * Rendered at the end of the `ModalWrapper.Header` content; nothing when both buttons are off
     */
    headerControls: ReactNode;

    /** `id` of the header: the modal takes its accessible name from it */
    headerId: string;

    /** Closes the modal */
    onClose: ActionFn;

    /**
     * Puts the slot on record in the modal, so that the legacy header, body and footer give way to it.
     * A slot among the direct children is recognized without the call; a wrapped one needs it
     * @returns Function that takes the slot off the record when it unmounts
     */
    registerSlot: (slot: ModalWrapperSlot) => () => void;
};

/** React context instance for ModalWrapper internal state */
export const ModalWrapperContext = createContext<ModalWrapperContextValue | undefined>(undefined);

/**
 * Returns the context of the nearest `<Modal>`.
 * Outside of a modal it is `undefined`: a slot then renders as a plain section without the modal buttons
 */
export const useModalWrapperContext = (): ModalWrapperContextValue | undefined => useContext(ModalWrapperContext);
