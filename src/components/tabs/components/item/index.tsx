import { FC } from "react";

import { getClassName, isNotNullish, Optional } from "@bodynarf/utils";

import { ElementPosition } from "@bbr/types";
import Icon from "@bbr/components/icon";

import { TabItem as Item } from "../..";

/** Tabs panel single tab item component props type */
export type TabItemProps = {
    /** Tab item */
    item: Item;

    /**
     * Active item identifier.
     * Not set when there are no items
     */
    activeItem: Optional<string>;
};

/** Tabs panel single tab item component */
const TabItem: FC<TabItemProps> = ({
    item, activeItem
}) => {
    if (isNotNullish(item.icon)) {
        return (
            <TabItemWithIcon
                item={item}
                activeItem={activeItem}
            />
        );
    }

    const isActive = activeItem === item.id;

    const className = getClassName([
        "bbr-tabs__tab",
        isActive ? "is-active" : undefined,
    ]);

    return (
        <li
            key={item.id}

            role="presentation"
            className={className}
            data-item-id={item.id}
        >
            <a
                role="tab"
                aria-selected={isActive}
                tabIndex={isActive ? 0 : -1}
            >
                {item.caption}
            </a>
        </li>
    );
};

export default TabItem;

/** Tabs panel single tab item with icon component */
const TabItemWithIcon: FC<TabItemProps> = ({
    item, activeItem
}) => {
    const iconConfig = item.icon!;
    const isActive = activeItem === item.id;

    const className = getClassName([
        "bbr-tabs__tab",
        isActive ? "is-active" : undefined,
    ]);

    if (iconConfig.position === ElementPosition.Right) {
        return (
            <li
                key={item.id}

                role="presentation"
                className={className}
                data-item-id={item.id}
            >
                <a
                    role="tab"
                    aria-selected={isActive}
                    tabIndex={isActive ? 0 : -1}
                >
                    <span>
                        {item.caption}
                    </span>

                    <Icon {...iconConfig} />
                </a>
            </li>
        );
    }

    return (
        <li
            key={item.id}

            role="presentation"
            className={className}
            data-item-id={item.id}
        >
            <a
                role="tab"
                aria-selected={isActive}
                tabIndex={isActive ? 0 : -1}
            >
                <Icon {...iconConfig} />

                <span>
                    {item.caption}
                </span>
            </a>
        </li>
    );
};
