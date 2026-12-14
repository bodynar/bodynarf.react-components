import { useCallback, useState, MouseEvent, KeyboardEvent, FC } from "react";

import { getClassName, isNullOrEmpty, isNullish } from "@bodynarf/utils";

import { ElementPosition, ElementSize } from "@bbr/types";
import { useUpdateEffect } from "@bbr/hooks";
import { getPositionClassName, getSizeClassName, mapDataAttributes } from "@bbr/utils";

import "./style.scss";

import { TabItem, TabsProps, TabsStyle } from "..";
import TabItemComponent from "../components/item";

/**
 * Tabs panel
 *
 * The active tab is the single Tab stop; ← / →, Home and End move to another tab and activate it
 * @throws Items are empty
 */
const Tabs: FC<TabsProps> = ({
    items, onActiveItemChange,
    defaultActive = items[0],
    size,
    position = ElementPosition.Left,
    style = TabsStyle.default, fullWidth = false,

    className, title, data,
}) => {
    if (items.length === 0) {
        throw new Error("Invalid configuration. Tab items must be defined");
    }

    const [activeItem, setActiveItem] = useState<TabItem>(defaultActive);

    const onTabsClick = useCallback(
        (event: MouseEvent<HTMLElement>) => {
            const closestTab = (event.target as HTMLElement).closest(".bbr-tabs__tab");

            if (isNullish(closestTab)) {
                return;
            }

            const itemId = closestTab.attributes.getNamedItem("data-item-id")?.value ?? "";

            if (isNullOrEmpty(itemId)) {
                return;
            }

            const item = items.find(({ id }) => id === itemId);

            if (isNullish(item) || item === activeItem) {
                return;
            }

            setActiveItem(item);
        },
        [activeItem, items]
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
                ? (isForward ? lastIndex : 0)
                : Math.min(lastIndex, Math.max(0, focusedIndex + (isForward ? 1 : -1)));

            // the tab that received the focus becomes active
            tabs[nextIndex]?.focus();
            setActiveItem(items[nextIndex]);
        },
        [items]
    );

    useUpdateEffect(() => onActiveItemChange(activeItem), [activeItem]);

    const elClassName = getClassName([
        "bbr-tabs",
        "tabs",
        className,
        getPositionClassName(position),
        getSizeClassName(size, ElementSize.Normal),
        style,
        fullWidth ? "is-fullwidth" : "",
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
                {items.map(item =>
                    <TabItemComponent
                        key={item.id}

                        item={item}
                        activeItem={activeItem.id}
                    />
                )}
            </ul>
        </nav>
    );
};

export default Tabs;
