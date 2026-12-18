import type { FC } from "react";

import { emptyFn, getClassName } from "@bodynarf/utils";

import { ElementColor, ElementPosition } from "@bbr/types";
import { getElementColorClassName, mapDataAttributes } from "@bbr/utils";
import { useTimeout } from "@bbr/hooks";

import "../../../styles/tokens.scss";
import "./style.scss";

import type { ToastProps } from "../types";
import ToastNotification from "../components/notification";
import ToastFixedContainer from "../components/fixedContainer";

/** Toast / Notification component */
const Toast: FC<ToastProps> = ({
    children,
    // eslint-disable-next-line @typescript-eslint/no-deprecated -- a deprecated prop stays supported until it is removed
    color = ElementColor.Default,
    style,
    closable = true,
    onClose = emptyFn,
    closeLabel = "Close",
    position = ElementPosition.Right,
    fixed = false,
    autoClose,

    className,
    title,
    data
}) => {
    useTimeout(onClose, autoClose ?? null);

    const notificationClassName = getClassName(["bbr-toast", "notification", getElementColorClassName(style ?? color), className]);

    const dataAttributes = mapDataAttributes(data);

    const notification = (
        <ToastNotification
            title={title}
            onClose={onClose}
            closable={closable}
            closeLabel={closeLabel}
            dataAttributes={dataAttributes}
            className={notificationClassName}
        >
            {children}
        </ToastNotification>
    );

    if (!fixed) {
        return notification;
    }

    const containerClassName = getClassName([
        "bbr-toast__container",
        position === ElementPosition.Right ? "bbr-toast__container--right" : "bbr-toast__container--left"
    ]);

    return <ToastFixedContainer className={containerClassName}>{notification}</ToastFixedContainer>;
};

export default Toast;
