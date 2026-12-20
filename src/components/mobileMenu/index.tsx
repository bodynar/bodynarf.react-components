import { FC, MouseEvent, ReactNode, SyntheticEvent, useLayoutEffect, useRef } from "react";

import styles from "./styles.module.scss";

type MobileMenuProps = {
    open: boolean;

    onClose: () => void;

    children: ReactNode;
};

const MobileMenu: FC<MobileMenuProps> = ({ open, onClose, children }) => {
    const dialogRef = useRef<HTMLDialogElement>(null);
    const closeButtonRef = useRef<HTMLButtonElement>(null);

    useLayoutEffect(() => {
        const dialog = dialogRef.current;

        if (dialog == null) {
            return;
        }

        if (open) {
            dialog.showModal();
            closeButtonRef.current?.focus();
        } else {
            dialog.close();
        }
    }, [open]);

    const handleCancel = (event: SyntheticEvent<HTMLDialogElement>) => {
        event.preventDefault();
        onClose();
    };

    const handleClick = (event: MouseEvent<HTMLDialogElement>) => {
        if ((event.target as Element).closest("a")) {
            onClose();

            return;
        }

        const { clientX, clientY } = event;
        const rect = event.currentTarget.getBoundingClientRect();

        const isInside = clientX >= rect.left
            && clientX <= rect.right
            && clientY >= rect.top
            && clientY <= rect.bottom;

        if (!isInside) {
            onClose();
        }
    };

    return (
        <dialog
            ref={dialogRef}
            className={styles.dialog}
            aria-labelledby="mobile-menu-title"
            onCancel={handleCancel}
            onClick={handleClick}
        >
            {open ? (
                <>
                    <header className={styles["dialog__header"]}>
                        <h2 id="mobile-menu-title" className={styles["dialog__title"]}>
                            Menu
                        </h2>
                        <button
                            ref={closeButtonRef}
                            type="button"
                            className={styles["dialog__close"]}
                            aria-label="Close menu"
                            onClick={onClose}
                        >
                            <i className="bi bi-x-lg" aria-hidden="true" />
                        </button>
                    </header>
                    <div className={styles["dialog__body"]}>
                        {children}
                    </div>
                </>
            ) : null}
        </dialog>
    );
};

export default MobileMenu;
