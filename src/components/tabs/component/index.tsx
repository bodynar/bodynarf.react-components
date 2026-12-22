import { type FC, type MouseEvent, type KeyboardEvent, useCallback, useEffect, useRef, useState } from "react";

import { getClassName, isNullOrEmpty, isNotNullish, isNullish } from "@bodynarf/utils";

import { ElementPosition, ElementSize } from "@bbr/types";
import { getPositionClassName, getSizeClassName, mapDataAttributes } from "@bbr/utils";

import "../../../styles/tokens.scss";
import "./style.scss";

import { type TabsProps, TabsStyle } from "../types";
import TabItemComponent from "../components/item";
import { getActiveTab } from "../utils";

/**
 * Tabs panel.
 * Keeps the active tab itself from `defaultActive`, or follows `activeId`
 *
 * An empty `items` renders an empty container. The first item that arrives after the mount becomes active.
 *
 * The active tab is the single Tab stop; ← / →, Home and End move to another tab and activate it
 */
const Tabs: FC<TabsProps> = ({
    items,
    activeId: controlledActiveId,
    onActiveItemChange,
    defaultActive,
    size,
    position = ElementPosition.Left,
    style = TabsStyle.default,
    fullWidth = false,

    className,
    title,
    data
}) => {
    const isControlled = !isNullish(controlledActiveId);
    const [internalActiveId, setInternalActiveId] = useState<string | undefined>(defaultActive?.id);
    const onActiveItemChangeRef = useRef(onActiveItemChange);
    const previousId = useRef(getActiveTab(items, controlledActiveId ?? internalActiveId)?.id);
    const requestedId = useRef<string | undefined>(undefined);

    useEffect(() => {
        onActiveItemChangeRef.current = onActiveItemChange;
    }, [onActiveItemChange]);

    useEffect(() => {
        const item = getActiveTab(items, controlledActiveId ?? internalActiveId);
        const changed = previousId.current !== item?.id;
        const confirmed = requestedId.current === item?.id;

        previousId.current = item?.id;
        requestedId.current = undefined;

        if (changed && !confirmed && isNotNullish(item)) {
            onActiveItemChangeRef.current?.(item);
        }
    });

    /** The user asks for another tab: it becomes active, or is reported to the parent that keeps the active tab */
    const requestActiveTab = useCallback(
        (itemId: string | undefined) => {
            if (isNotNullish(controlledActiveId)) {
                const item = items.find(({ id }) => id === itemId);

                if (isNotNullish(item) && item.id !== controlledActiveId) {
                    requestedId.current = item.id;
                    onActiveItemChangeRef.current?.(item);
                }

                return;
            }

            setInternalActiveId(itemId);
        },
        [items, controlledActiveId]
    );

    const onTabsClick = useCallback(
        (event: MouseEvent<HTMLElement>) => {
            const closestTab = (event.target as HTMLElement).closest(".bbr-tabs__tab");

            if (isNullish(closestTab)) {
                return;
            }

            const itemId = closestTab.attributes.getNamedItem("data-item-id")?.value ?? "";

            if (isNullOrEmpty(itemId) || itemId === getActiveTab(items, controlledActiveId ?? internalActiveId)?.id) {
                return;
            }

            requestActiveTab(itemId);
        },
        [items, controlledActiveId, internalActiveId, requestActiveTab]
    );

    const onTabsKeyDown = useCallback(
        (event: KeyboardEvent<HTMLElement>) => {
            if (event.key !== "Home" && event.key !== "End" && event.key !== "ArrowLeft" && event.key !== "ArrowRight") {
                return;
            }

            event.preventDefault();

            const tabs = Array.from(event.currentTarget.querySelectorAll<HTMLAnchorElement>('[role="tab"]'));
            const focusedIndex = tabs.indexOf(event.target as HTMLAnchorElement);
            const lastIndex = tabs.length - 1;
            const isEdgeKey = event.key === "Home" || event.key === "End";
            const isForward = event.key === "ArrowRight" || event.key === "End";

            const nextIndex = isEdgeKey
                ? isForward
                    ? lastIndex
                    : 0
                : Math.min(lastIndex, Math.max(0, focusedIndex + (isForward ? 1 : -1)));

            // the tab that received the focus becomes active
            tabs[nextIndex]?.focus();
            requestActiveTab(items[nextIndex]?.id);
        },
        [items, requestActiveTab]
    );

    // The active tab is gone from `items`: the first one becomes active, as on the mount
    if (!isControlled && isNotNullish(internalActiveId) && isNullish(items.find(({ id }) => id === internalActiveId))) {
        setInternalActiveId(items[0]?.id);
    }

    const activeItem = getActiveTab(items, controlledActiveId ?? internalActiveId);
    const activeItemId = activeItem?.id;

    const elClassName = getClassName([
        "bbr-tabs",
        "tabs",
        className,
        getPositionClassName(position),
        getSizeClassName(size, ElementSize.Normal),
        style,
        fullWidth ? "is-fullwidth" : ""
    ]);

    const dataAttributes = mapDataAttributes(data);

    return (
        <nav
            {...dataAttributes}

            title={title}
            onClick={onTabsClick}
            className={elClassName}
            onKeyDown={onTabsKeyDown}
        >
            <ul role="tablist">
                {items.map((item) => (
                    <TabItemComponent
                        key={item.id}

                        item={item}
                        activeItem={activeItemId}
                    />
                ))}
            </ul>
        </nav>
    );
};

export default Tabs;
