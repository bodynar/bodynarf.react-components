import { FC, useCallback, useRef, useState } from "react";

import { getClassName, isNullish, isNullOrEmpty } from "@bodynarf/utils";

import { ElementSize } from "@bbr/types";
import { getSizeClassName, mapDataAttributes, shouldOpenUpward, warnInDevelopment } from "@bbr/utils";
import Icon from "@bbr/components/icon";
import DropdownMenu, { DropdownMenuItem } from "@bbr/components/dropdownMenu";
import { PopoverPosition } from "@bbr/components/popover";

import "../../../styles/tokens.scss";
import "./style.scss";

import { MenuButtonDivider, MenuButtonEntry, MenuButtonProps } from "..";

/**
 * Button that opens a dropdown list of actions, without a primary action.
 * An empty `icon` renders nothing and warns in development
 */
const MenuButton: FC<MenuButtonProps> = ({
    style,
    actions,
    size,
    icon = "three-dots-vertical",
    toggleLabel,
    light = false,
    outlined = false,
    rounded = false,
    disabled = false,
    hideOnOuterClick = true,

    className, title, data,
}) => {
    const [isOpenUp, setIsOpenUp] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);

    const onMenuToggle = useCallback((next: boolean) => {
        if (next && containerRef.current) {
            setIsOpenUp(shouldOpenUpward(containerRef.current, actions.length));
        }
    }, [actions.length]);

    if (isNullOrEmpty(icon)) {
        warnInDevelopment("[MenuButton] No content provided: set the icon");

        return null;
    }

    // The title of the component names the toggle when the dedicated label is not set
    const toggleName = toggleLabel || title || undefined;

    if (isNullish(toggleName)) {
        warnInDevelopment("[MenuButton] The toggle has no accessible name: set toggleLabel or title");
    }

    const menuItems: DropdownMenuItem[] = actions.map(entry =>
        isMenuButtonDivider(entry)
            ? { key: entry.id, type: "separator" }
            : {
                key: entry.id,
                label: entry.caption,
                icon: entry.icon,
                title: entry.title,
                disabled: entry.disabled,
                onClick: entry.onClick,
            }
    );

    const sizeClass = getSizeClassName(size);

    const iconSize = size === ElementSize.Large
        ? ElementSize.Medium
        : size === ElementSize.Medium
            ? ElementSize.Normal
            : ElementSize.Small;

    const toggleClassName = getClassName([
        "bbr-button",
        "button",
        "bbr-menu-button__toggle",
        `is-${style}`,
        light ? "is-light" : "",
        sizeClass,
        outlined ? "is-outlined" : "",
        rounded ? "is-rounded" : "",
    ]);

    const containerClassName = getClassName([
        "bbr-menu-button",
        className,
    ]);

    const dataAttributes = mapDataAttributes(data);

    return (
        <div
            {...dataAttributes}

            title={title}
            ref={containerRef}
            className={containerClassName}
        >
            <DropdownMenu

                items={menuItems}
                disabled={disabled}

                onToggle={onMenuToggle}
                hideOnOuterClick={hideOnOuterClick}

                position={isOpenUp ? PopoverPosition.Top : PopoverPosition.Bottom}

                trigger={
                    <button
                        type="button"
                        disabled={disabled}
                        aria-label={toggleName}
                        className={toggleClassName}
                    >
                        <Icon
                            name={icon}
                            size={iconSize}
                        />
                    </button>
                }
            />
        </div>
    );
};

export default MenuButton;

/** Returns true if the entry is a divider */
const isMenuButtonDivider = (entry: MenuButtonEntry): entry is MenuButtonDivider =>
    (entry as MenuButtonDivider).type === "divider";
