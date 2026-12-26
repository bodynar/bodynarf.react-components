import { type FC, type MouseEvent, type ReactNode } from "react";

import { getClassName, isNotNullish, isNullish } from "@bodynarf/utils";

import { mapDataAttributes } from "@bbr/utils";

import Icon from "@bbr/components/icon";

import "../../../styles/tokens.scss";
import "./style.scss";

import type { MenuItemConfig, MenuProps } from "../types";
import { getSectionKey } from "../utils";

/** Vertical navigation menu based on Bulma `.menu` */
const Menu: FC<MenuProps> = ({
    sections,
    activeItemId,
    onItemClick,
    onClick,

    className,
    title,
    data
}) => {
    const dataAttributes = mapDataAttributes(data);

    const elClassName = getClassName(["bbr-menu", "menu", className]);

    const handleItemClick = (item: MenuItemConfig, event: MouseEvent<HTMLElement>): void => {
        if (item.disabled) {
            event.preventDefault();
            return;
        }

        onItemClick?.(item.id);
    };

    return (
        // eslint-disable-next-line jsx-a11y/click-events-have-key-events -- the items work with the keyboard on their own (Enter on a link or a button); the handler receives the clicks bubbled from the whole menu
        <aside
            {...dataAttributes}

            title={title}
            onClick={onClick}
            className={elClassName}
        >
            {sections.map((section, sectionIndex) => (
                <div
                    key={getSectionKey(section, sectionIndex)}

                    className="bbr-menu__section"
                >
                    {isNotNullish(section.label) && <p className="menu-label">{section.label}</p>}

                    <ul className="menu-list">
                        {section.items.map((item) => (
                            <MenuItem
                                key={item.id}

                                item={item}
                                activeItemId={activeItemId}
                                handleItemClick={handleItemClick}
                            />
                        ))}
                    </ul>
                </div>
            ))}
        </aside>
    );
};

export default Menu;

/** Props for the {@link MenuItem} component */
type MenuItemProps = {
    /** The menu item configuration */
    item: MenuItemConfig;

    /** The ID of the currently active menu item */
    activeItemId?: string;

    /** Callback function to handle item click events */
    handleItemClick: (item: MenuItemConfig, event: MouseEvent<HTMLElement>) => void;
};

/** Component representing a single menu item: a link with an address, otherwise a button */
const MenuItem: FC<MenuItemProps> = ({ item, activeItemId, handleItemClick }) => {
    const isActive = item.id === activeItemId;

    const stateClassName = getClassName([isActive ? "is-active" : "", item.disabled ? "bbr-menu__item--disabled" : ""]);

    const content: ReactNode = (
        <>
            {isNotNullish(item.icon) && (
                <span className="icon is-small mr-2">
                    <Icon name={item.icon} />
                </span>
            )}
            {item.label}
        </>
    );

    const itemEvents = {
        "aria-disabled": item.disabled || undefined,
        "aria-current": isActive ? ("page" as const) : undefined,
        onClick: (event: MouseEvent<HTMLElement>) => handleItemClick(item, event)
    };

    // An item without an address has nothing to navigate to: it only reports the click
    if (isNullish(item.href)) {
        return (
            <li>
                <button
                    {...itemEvents}

                    type="button"
                    className={getClassName(["bbr-menu__item", stateClassName])}
                >
                    {content}
                </button>
            </li>
        );
    }

    return (
        <li>
            <a
                {...itemEvents}

                href={item.href}
                className={stateClassName || undefined}
            >
                {content}
            </a>
        </li>
    );
};
