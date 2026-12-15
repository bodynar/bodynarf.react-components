import { FC } from "react";

import { getClassName } from "@bodynarf/utils";

import { ElementColor } from "@bbr/types";
import { getElementColorClassName } from "@bbr/utils";
import { useTimeout } from "@bbr/hooks";

import { NotificationItem } from "../..";

/** Props for the {@link NotificationEntry} component */
type NotificationEntryProps = {
    item: NotificationItem;

    /** Called with the `id` of the entry when its close button is clicked or the `autoClose` delay passes */
    onClose: (id: string) => void;
};

/** A single notification toast entry */
const NotificationEntry: FC<NotificationEntryProps> = ({ item, onClose }) => {
    useTimeout(() => onClose(item.id), item.autoClose ?? null);

    const notificationClassName = getClassName([
        "bbr-notification-entry",
        "notification",
        getElementColorClassName(item.style ?? item.color ?? ElementColor.Default),
    ]);

    const handleClose = () => onClose(item.id);

    return (
        <div className={notificationClassName}>
            {(item.closable ?? true)
                ? (
                    <button
                        type="button"
                        className="delete"
                        onClick={handleClose}
                        aria-label={item.dismissLabel ?? "Dismiss"}
                    />
                )
                : null}
            {item.content}
        </div>
    );
};

export default NotificationEntry;
