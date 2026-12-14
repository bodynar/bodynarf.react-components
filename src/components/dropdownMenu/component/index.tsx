import { FC, KeyboardEvent, ReactNode, useCallback, useEffect, useState } from "react";

import { getClassName } from "@bodynarf/utils";

import Icon from "@bbr/components/icon";
import Popover, { PopoverPosition } from "@bbr/components/popover";

import "./style.scss";

import { DropdownMenuItem, DropdownMenuProps } from "..";

/** Dropdown menu — popover based list of actions */
const DropdownMenu: FC<DropdownMenuProps> = ({
    items, trigger,
    position = PopoverPosition.Bottom,
    hideOnOuterClick = true,
    onToggle,
    disabled = false,

    className, title, data,
}) => {
    const [visible, setVisible] = useState(false);

    const onPopoverToggle = useCallback((next: boolean) => {
        if (disabled) {
            return;
        }

        setVisible(next);
        onToggle?.(next);
    }, [disabled, onToggle]);

    // Without it the menu is only hidden by `disabled` and opens by itself when the lock is lifted
    useEffect(() => {
        if (disabled && visible) {
            setVisible(false);
            onToggle?.(false);
        }
    }, [disabled, visible, onToggle]);

    const onItemClick = useCallback((item: DropdownMenuItem) => {
        setVisible(false);

        item.onClick?.();
    }, []);

    const renderItem = (item: DropdownMenuItem): ReactNode => {
        switch (item.type) {
            case "separator":
                return (
                    <li key={item.key}>
                        <hr />
                    </li>
                );

            case "header":
                return (
                    <li
                        key={item.key}

                        className="bbr-dropdown-menu__header"
                    >
                        {item.label}
                    </li>
                );

            default:
                return (
                    <MenuItem
                        key={item.key}

                        item={item}
                        onClick={onItemClick}
                    />
                );
        }
    };

    return (
        <Popover

            data={data}
            title={title}
            position={position}
            className={className}
            hideOnOuterClick={hideOnOuterClick}

            visible={visible}
            onToggle={onPopoverToggle}

        >
            <Popover.Trigger>
                {trigger}
            </Popover.Trigger>
            <Popover.Content className="bbr-dropdown-menu__container">
                <ul
                    role="menu"

                    className="bbr-dropdown-menu"
                >
                    {items.map(renderItem)}
                </ul>
            </Popover.Content>
        </Popover>
    );
};

/** Props of a single dropdown menu item */
type MenuItemProps = {
    /** Menu entry to render */
    item: DropdownMenuItem;

    /** Called when the item is activated */
    onClick: (item: DropdownMenuItem) => void;
};

/** A single clickable dropdown menu entry */
const MenuItem: FC<MenuItemProps> = ({ item, onClick }) => {
    const elClassName = getClassName([
        "bbr-dropdown-menu__item",
        item.disabled ? "is-disabled" : "",
    ]);

    const onKeyDown = useCallback((event: KeyboardEvent<HTMLAnchorElement>) => {
        if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            onClick(item);
        }
    }, [item, onClick]);

    return (
        <li>
            <a

                role="menuitem"
                title={item.title}
                className={elClassName}
                aria-disabled={item.disabled}
                tabIndex={item.disabled ? -1 : 0}

                onKeyDown={item.disabled ? undefined : onKeyDown}
                onClick={item.disabled ? undefined : () => onClick(item)}

            >
                {item.icon
                    ? (
                        <span className="icon">
                            <Icon {...item.icon} />
                        </span>
                    )
                    : null
                }
                <span>
                    {item.label}
                </span>
            </a>
        </li>
    );
};

export default DropdownMenu;
