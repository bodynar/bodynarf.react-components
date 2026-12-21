import {
    FC, KeyboardEventHandler, MouseEvent as ReactMouseEvent, ReactNode, RefObject, SyntheticEvent, useEffect,
    useLayoutEffect, useRef, useState,
} from "react";

import { ignoreHeldEnter, isMac } from "../../shared/utils";

import styles from "./styles.module.scss";

// The second press of a double click on the button that opened the dialog lands on the backdrop too: it keeps
// the dialog open. macOS turns Ctrl+click into the context menu, and no click follows that press
const isClosingPress = (event: Pick<MouseEvent, "button" | "detail" | "ctrlKey">): boolean =>
    event.button === 0 && event.detail < 2 && !(isMac && event.ctrlKey);

// The browser keeps the count of a double or triple click when the element under the pointer changes, so the presses
// after the one that closed the dialog would reach the page underneath: they are swallowed while the series lasts
// A mouse event carries the count; a pointer event has none and comes first, so the press is matched by place and time
const SERIES_TIME = 500;
const SERIES_DISTANCE = 4;
const SERIES_EVENTS = ["mousedown", "mouseup", "click", "dblclick"] as const;

let seriesAt = -Infinity;
let seriesX = 0;
let seriesY = 0;
let seriesPointer = false;
let seriesListening = false;

const inSeries = (x: number, y: number): boolean =>
    performance.now() - seriesAt <= SERIES_TIME && Math.hypot(x - seriesX, y - seriesY) <= SERIES_DISTANCE;

const onSeriesPointerDown = (event: PointerEvent) => {
    seriesPointer = event.pointerType === "mouse" && event.button === 0 && inSeries(event.clientX, event.clientY);

    if (seriesPointer) {
        event.stopPropagation();
    }
};

const onSeriesPointerUp = (event: PointerEvent) => {
    if (seriesPointer) {
        seriesPointer = false;
        event.stopPropagation();
    }
};

const onSeriesMouse = (event: MouseEvent) => {
    const later = event.button === 0 && event.detail > 1 && seriesAt >= 0;

    if (later) {
        event.preventDefault();
        event.stopPropagation();
    }

    if (event.button === 0 && event.type === "mousedown") {
        // A press of another series ends this one; the third press of a triple click continues from the second
        seriesAt = later ? performance.now() : -Infinity;
        seriesX = event.clientX;
        seriesY = event.clientY;
    }
};

// Closes the dialog after a press. The listeners stay for good: they have to outlive the render that closes it
const closeAfterPress = (onClose: () => void, event: Pick<MouseEvent, "clientX" | "clientY" | "detail">): void => {
    // A click from the keyboard has no place
    if (event.detail > 0) {
        seriesAt = performance.now();
        seriesX = event.clientX;
        seriesY = event.clientY;

        if (!seriesListening) {
            seriesListening = true;

            document.addEventListener("pointerdown", onSeriesPointerDown, true);
            document.addEventListener("pointerup", onSeriesPointerUp, true);

            for (const type of SERIES_EVENTS) {
                document.addEventListener(type, onSeriesMouse, true);
            }
        }
    }

    onClose();
};

type DialogProps = {
    open: boolean;

    /** `drawer` is the full height panel on the right, `modal` is the centred box */
    variant: "drawer" | "modal";

    title: string;

    /** `id` of the title, for `aria-labelledby` */
    titleId: string;

    closeLabel: string;

    onClose: () => void;

    /** Key presses anywhere in the dialog, the header included */
    onKeyDown?: KeyboardEventHandler<HTMLDialogElement>;

    /** Element to focus when the dialog opens; the close button when omitted */
    initialFocusRef?: RefObject<HTMLElement | null>;

    /**
     * Element to focus after closing, when the browser has no element to return the focus to.
     * A list is tried in order until an element takes the focus
     */
    returnFocusRef?: RefObject<HTMLElement | null> | ReadonlyArray<RefObject<HTMLElement | null>>;

    /** Element to focus after a link of the dialog is followed, whatever had the focus before */
    navigateFocusRef?: RefObject<HTMLElement | null>;

    children: ReactNode;
};

/** Modal dialog on top of a dimmed page; closed by Esc, the close button and a press outside */
const Dialog: FC<DialogProps> = ({
    open, variant, title, titleId, closeLabel, onClose, onKeyDown, initialFocusRef, returnFocusRef, navigateFocusRef,
    children,
}) => {
    const dialogRef = useRef<HTMLDialogElement>(null);
    const closeButtonRef = useRef<HTMLButtonElement>(null);
    // The dialog closes in the render that follows the click on a link; the flag lives until the close event
    const followedLinkRef = useRef(false);
    // Children mount in the re-render that follows showModal(), so their layout effects see a laid-out dialog
    const [shown, setShown] = useState(false);

    useLayoutEffect(() => {
        const dialog = dialogRef.current;

        if (dialog == null) {
            return;
        }

        if (open) {
            if (!dialog.open) {
                dialog.showModal();
            }
        } else if (dialog.open) {
            dialog.close();

            // The browser returns the focus to the element that had it before. After Ctrl+K on a fresh page
            // there is none, and after a link is followed the new page takes the focus instead (handleClose)
            if (!followedLinkRef.current || navigateFocusRef == null) {
                const active = document.activeElement;

                if (active == null || active === document.body || dialog.contains(active)) {
                    for (const ref of [returnFocusRef].flat()) {
                        const element = ref?.current;

                        // In the sticky header and always in view: a focusing that scrolls would move the page
                        element?.focus({ preventScroll: true });

                        if (element != null && document.activeElement === element) {
                            break;
                        }
                    }
                }
            }
        }

        setShown(open);
    }, [open, returnFocusRef, navigateFocusRef]);

    // The reserved scrollbar gutter lies outside of the dialog and of its backdrop: a press there reaches
    // the document root only. For the modal the strip is painted like the backdrop, so the press closes the dialog.
    // For the panel it is painted like the edge of the panel: the dialog stays open and keeps the focus
    useEffect(() => {
        if (!open) {
            return;
        }

        const onRootMouseDown = (event: MouseEvent) => {
            if (event.target !== document.documentElement) {
                return;
            }

            event.preventDefault();

            if (variant === "modal" && isClosingPress(event)) {
                closeAfterPress(onClose, event);
            }
        };

        document.addEventListener("mousedown", onRootMouseDown);

        return () => document.removeEventListener("mousedown", onRootMouseDown);
    }, [open, variant, onClose]);

    // The browser returns the focus to the element that had it before the dialog opened in a task of its own,
    // queued ahead of the close event: a timer started here runs after it for sure
    const handleClose = () => {
        if (!followedLinkRef.current) {
            return;
        }

        followedLinkRef.current = false;

        if (navigateFocusRef != null) {
            setTimeout(() => navigateFocusRef.current?.focus({ preventScroll: true }), 0);
        }
    };

    useLayoutEffect(() => {
        if (shown) {
            (initialFocusRef?.current ?? closeButtonRef.current)?.focus();
        }
    }, [shown, initialFocusRef]);

    const handleCancel = (event: SyntheticEvent<HTMLDialogElement>) => {
        event.preventDefault();
        onClose();
    };

    // The backdrop press is caught here and not on click: a click that ends on the backdrop
    // after selecting text in the field is not a press on the backdrop.
    // The default action of the press would take the focus off the field even when the press keeps the dialog open
    const handleMouseDown = (event: ReactMouseEvent<HTMLDialogElement>) => {
        if (event.target !== event.currentTarget) {
            return;
        }

        event.preventDefault();

        if (isClosingPress(event)) {
            closeAfterPress(onClose, event);
        }
    };

    // Only a click that the page handles closes the dialog: React Router cancels the default action of the clicks
    // it follows. A click left to the browser opens a new tab or a download; the page stays, and so does the dialog
    const handleClick = (event: ReactMouseEvent<HTMLDialogElement>) => {
        if ((event.target as Element).closest("a") != null && event.nativeEvent.defaultPrevented) {
            followedLinkRef.current = true;
            closeAfterPress(onClose, event);
        }
    };

    const handleCloseClick = (event: ReactMouseEvent<HTMLButtonElement>) => closeAfterPress(onClose, event);

    // The demos listen for keys on document and window: no keydown pressed in the dialog reaches them
    const handleDialogKeyDown: KeyboardEventHandler<HTMLDialogElement> = event => {
        event.stopPropagation();

        onKeyDown?.(event);
    };

    const variantClassName = variant === "drawer" ? styles["dialog--drawer"] : styles["dialog--modal"];

    return (
        <dialog
            ref={dialogRef}
            className={`${styles.dialog} ${variantClassName}`}
            data-variant={variant}
            aria-labelledby={titleId}
            onCancel={handleCancel}
            onClose={handleClose}
            onMouseDown={handleMouseDown}
            onClick={handleClick}
            onKeyDown={handleDialogKeyDown}
        >
            {shown ? (
                <>
                    {/* Not a `header` element: inside a `dialog` it would become a second `banner` landmark */}
                    <div className={styles["dialog__header"]}>
                        <h2 id={titleId} className={styles["dialog__title"]}>
                            {title}
                        </h2>
                        <button
                            ref={closeButtonRef}
                            type="button"
                            className={styles["dialog__close"]}
                            aria-label={closeLabel}
                            onClick={handleCloseClick}
                            onKeyDown={ignoreHeldEnter}
                        >
                            <i className="bi bi-x-lg" aria-hidden="true" />
                        </button>
                    </div>
                    <div className={styles["dialog__body"]}>
                        {children}
                    </div>
                </>
            ) : null}
        </dialog>
    );
};

export default Dialog;
