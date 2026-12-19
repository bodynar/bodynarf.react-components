import { type FC, useContext, useEffect } from "react";

import { getClassName } from "@bodynarf/utils";

import { ElementPosition } from "@bbr/types";
import { warnInDevelopment } from "@bbr/utils";

import "../../../styles/tokens.scss";
import "./style.scss";

import type { NotificationContainerProps } from "../types";

import { NotificationContext } from "./context";
import { NotificationProvider } from "./provider";

import NotificationEntry from "../components/entry";

/** Renders the stacked notification list at a fixed position on screen */
// eslint-disable-next-line custom/functional-component-definition
const NotificationContainer: FC<NotificationContainerProps> & {
    Provider: typeof NotificationProvider;
} = ({ position = ElementPosition.Right, maxVisible = 5 }) => {
    const ctx = useContext(NotificationContext);

    if (ctx === null) {
        warnInDevelopment("[NotificationContainer] No provider found: nothing is shown. Wrap the tree in <NotificationContainer.Provider>");

        return null;
    }

    const { items, remove } = ctx;
    const isOverflowing = items.length > maxVisible;

    // The entries beyond `maxVisible` leave the stack: one that has left it does not come back when
    // an older one is dismissed
    useEffect(() => {
        if (!isOverflowing) {
            return;
        }

        items.slice(maxVisible).forEach((item) => remove(item.id));
    }, [isOverflowing, items, maxVisible, remove]);

    const visibleItems = items.slice(0, maxVisible);

    const containerClassName = getClassName([
        "bbr-notification-container",
        position === ElementPosition.Right ? "bbr-notification-container--right" : "bbr-notification-container--left"
    ]);

    const handleClose = ctx.remove;

    // The container is the single live region of the stack: it is mounted before any entry appears,
    // and nested live regions (a `role="status"` per entry) are announced twice by some screen readers
    return (
        <div aria-live="polite" className={containerClassName}>
            {visibleItems.map((item) => (
                <NotificationEntry
                    key={item.id}

                    item={item}
                    onClose={handleClose}
                />
            ))}
        </div>
    );
};

NotificationContainer.Provider = NotificationProvider;

export default NotificationContainer;
