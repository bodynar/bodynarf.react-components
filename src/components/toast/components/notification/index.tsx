import { FC, ReactNode } from "react";

import { ActionFn } from "@bodynarf/utils";

/** Toast notification body props */
type ToastNotificationProps = {
    /** Notification content */
    children: ReactNode;

    /** Computed root class name */
    className: string;

    /** Mapped data-* attributes */
    dataAttributes: object;

    /** Show close button */
    closable: boolean;

    /** Accessible name of the close button */
    closeLabel: string;

    /** HTML title attribute */
    title?: string;

    /** Close button click handler */
    onClose: ActionFn;
};

/** Inner notification element: a live region, so that a toast shown from the page is announced */
const ToastNotification: FC<ToastNotificationProps> = ({
    children,
    className,
    title,
    dataAttributes,
    closable,
    closeLabel,
    onClose,
}) => {
    return (
        <div
            {...dataAttributes}

            title={title}
            role="status"
            className={className}
        >
            {closable === true && (
                <button
                    type="button"
                    onClick={onClose}
                    className="delete"
                    aria-label={closeLabel}
                />
            )}
            {children}
        </div>
    );
};

export default ToastNotification;
