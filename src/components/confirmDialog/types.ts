import type { ReactNode } from "react";

import type { ActionFn } from "@bodynarf/utils";

import type { BaseElementProps, ElementColor } from "@bbr/types";

/** ConfirmDialog component props */
export type ConfirmDialogProps = BaseElementProps & {
    /** Whether the dialog is currently visible */
    visible: boolean;

    /**
     * Dialog title / heading.
     * Also the accessible name of the dialog.
     * @default "Are you sure?"
     */
    title?: string;

    /**
     * Descriptive text shown below the title.
     * Also accepts ReactNode for rich content; the dialog refers to it as its description.
     */
    message?: ReactNode;

    /**
     * Label for the confirm button.
     * @default "Confirm"
     */
    confirmLabel?: string;

    /**
     * Label for the cancel button. Also the accessible name of the backdrop, which cancels the dialog
     * while it is dismissible.
     * @default "Cancel"
     */
    cancelLabel?: string;

    /**
     * Color of the confirm button.
     * @default ElementColor.Danger
     */
    confirmColor?: ElementColor;

    /**
     * When true, the confirm button shows a loading spinner.
     * Both buttons are disabled, and the backdrop with the Escape key do not close the dialog,
     * whatever `dismissible` is.
     * Use this while an async `onConfirm` is in progress.
     * @default false
     */
    isLoading?: boolean;

    /**
     * Bootstrap icon name (without `bi-` prefix) shown next to the title.
     * @default "exclamation-triangle"
     */
    icon?: string;

    /**
     * When `false`, clicking the backdrop or pressing Escape does NOT close the dialog.
     * The user must interact with one of the buttons.
     * @default true
     */
    dismissible?: boolean;

    /**
     * The opposite of `dismissible`: `true` keeps the dialog from being closed by the backdrop and by Escape.
     * @deprecated [Will be removed in v1.18] Since v1.17 — use `dismissible` instead.
     * @default false
     */
    cancellable?: boolean;

    /** Called when the user clicks the confirm button */
    onConfirm: ActionFn;

    /**
     * Called when the user clicks the cancel button or the backdrop, or presses Escape.
     * The backdrop and the Escape key work only while `dismissible` is `true` and `isLoading` is `false`
     */
    onCancel: ActionFn;
};
