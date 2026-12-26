import { type FC, useContext, useEffect } from "react";

import { getClassName } from "@bodynarf/utils";

import { ElementPosition } from "@bbr/types";

import "../../../styles/tokens.scss";
import "./style.scss";

import type { NotificationContainerProps } from "../types";

import { NotificationContext, type NotificationContextValue } from "./context";
import { NotificationProvider } from "./provider";

import NotificationEntry from "../components/entry";

/** Props of the stack of the entries: the props of the container and the context its provider has given */
type NotificationStackProps = NotificationContainerProps & {
    /** Value of the provider the container has found */
    ctx: NotificationContextValue;
};

/** Renders the stacked notification list at a fixed position on screen */
const NotificationStack: FC<NotificationStackProps> = ({ position = ElementPosition.Right, maxVisible = 5, ctx }) => {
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

/** The container of the notification list: the entries come from the provider, so without one there is nothing to show */
// eslint-disable-next-line custom/functional-component-definition
const NotificationContainer: FC<NotificationContainerProps> & {
    Provider: typeof NotificationProvider;
} = (props) => {
    const ctx = useContext(NotificationContext);

    if (ctx === null) {
        throw new Error("[NotificationContainer] No provider found: nothing is shown. Wrap the tree in <NotificationContainer.Provider>");
    }

    return <NotificationStack {...props} ctx={ctx} />;
};

NotificationContainer.Provider = NotificationProvider;

export default NotificationContainer;
