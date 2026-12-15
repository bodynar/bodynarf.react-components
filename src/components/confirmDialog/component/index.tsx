import { FC, HTMLAttributes, useCallback } from "react";

import { getClassName, isNotNullish } from "@bodynarf/utils";

import { ElementColor } from "@bbr/types";
import { getClickableElementProps, mapDataAttributes } from "@bbr/utils";
import { useOverlay, useStableId } from "@bbr/hooks";
import Button, { ButtonStyle } from "@bbr/components/button";
import Icon from "@bbr/components/icon";

import "../../../styles/tokens.scss";
import "./style.scss";

import { ConfirmDialogProps } from "..";

/** Confirmation dialog — a focused modal asking the user to confirm or cancel an action */
const ConfirmDialog: FC<ConfirmDialogProps> = ({
    visible,
    title = "Are you sure?",
    message,
    confirmLabel = "Confirm",
    cancelLabel = "Cancel",
    confirmColor = ElementColor.Danger,
    isLoading = false,
    icon = "exclamation-triangle",
    cancellable = false,
    onConfirm,
    onCancel,

    className, title: elTitle, data,
}) => {
    const titleId = useStableId();
    const messageId = useStableId();

    // The key reaches the handler only while the dialog is the top layer;
    // a non-cancellable dialog keeps it to itself: the layer below stays open
    const handleKeyDown = useCallback((event: KeyboardEvent) => {
        if (event.key === "Escape" && !cancellable) {
            onCancel();
        }
    }, [cancellable, onCancel]);

    const { overlayRef, renderPortal } = useOverlay<HTMLDivElement>({
        open: visible,
        lockScroll: true,
        trapFocus: true,
        initialFocus: "first",
        onKeyDown: handleKeyDown,
    });

    if (!visible) {
        return null;
    }

    const dataAttributes = mapDataAttributes(data);
    const confirmButtonStyle = colorToButtonStyle(confirmColor);

    const modalClassName = getClassName([
        "bbr-confirm-dialog",
        "modal",
        "is-active",
        className,
    ]);

    const cardClassName = getClassName([
        "modal-card",
        "bbr-confirm-dialog__card",
        !isNotNullish(message) ? "bbr-confirm-dialog__card--compact" : "",
    ]);

    // The backdrop of a non-cancellable dialog is the way to close it, from the keyboard too
    const { role, tabIndex, onKeyDown }: HTMLAttributes<HTMLDivElement> = cancellable
        ? {}
        : getClickableElementProps<HTMLDivElement>();

    return renderPortal(
        <div
            {...dataAttributes}

            title={elTitle}
            className={modalClassName}
        >
            <div
                role={role}
                tabIndex={tabIndex}
                onKeyDown={onKeyDown}

                className="modal-background"
                onClick={cancellable ? undefined : onCancel}
                aria-label={cancellable ? undefined : cancelLabel}
            />
            <div
                tabIndex={-1}
                role="dialog"
                ref={overlayRef}

                aria-modal="true"
                aria-labelledby={titleId}
                aria-describedby={isNotNullish(message) ? messageId : undefined}

                className={cardClassName}
            >
                <header className="modal-card-head bbr-confirm-dialog__head">
                    <Icon
                        name={icon}
                        className="bbr-confirm-dialog__icon"
                    />
                    <p
                        id={titleId}
                        className="modal-card-title"
                    >
                        {title}
                    </p>
                </header>

                {isNotNullish(message) && (
                    <section
                        id={messageId}
                        className="modal-card-body bbr-confirm-dialog__body"
                    >
                        {typeof message === "string"
                            ? (
                                <p>
                                    {message}
                                </p>
                            ) : message
                        }
                    </section>
                )}

                <footer className="modal-card-foot bbr-confirm-dialog__foot">
                    <Button
                        onClick={onCancel}
                        disabled={isLoading}
                        caption={cancelLabel}
                        style={ButtonStyle.Light}
                    />

                    <Button
                        onClick={onConfirm}
                        disabled={isLoading}
                        isLoading={isLoading}
                        caption={confirmLabel}
                        style={confirmButtonStyle}
                    />
                </footer>
            </div>
        </div>,
    );
};

/** Map from ElementColor to the corresponding ButtonStyle */
const elementColorToButtonStyle = new Map<ElementColor, ButtonStyle>([
    [ElementColor.Default, ButtonStyle.Default],
    [ElementColor.Primary, ButtonStyle.Primary],
    [ElementColor.Link, ButtonStyle.Link],
    [ElementColor.Info, ButtonStyle.Info],
    [ElementColor.Success, ButtonStyle.Success],
    [ElementColor.Warning, ButtonStyle.Warning],
    [ElementColor.Danger, ButtonStyle.Danger],
]);

/** Map ElementColor to ButtonStyle */
function colorToButtonStyle(color: ElementColor): ButtonStyle {
    return elementColorToButtonStyle.get(color) ?? ButtonStyle.Default;
}

export default ConfirmDialog;
