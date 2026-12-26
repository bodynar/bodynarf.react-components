import {
    cloneElement,
    isValidElement,
    type FC,
    type KeyboardEvent,
    type ReactNode,
    useCallback,
    useEffect,
    useMemo,
    useRef,
    useState
} from "react";

import { getClassName, isNullish } from "@bodynarf/utils";

import { getTabStopIndex, useElementRef, useKeyboardNavigation, useStableId } from "@bbr/hooks";

import Icon from "@bbr/components/icon";
import Popover, { PopoverPosition } from "@bbr/components/popover";

import "../../../styles/tokens.scss";
import "./style.scss";

import type { DropdownMenuItem, DropdownMenuProps } from "../types";

/** Selector of the clickable items of the menu, in the DOM order */
const itemSelector = ".bbr-dropdown-menu__item";

const enabledItemSelector = `${itemSelector}:not(.is-disabled)`;

const isClickable = (item: DropdownMenuItem): boolean => isNullish(item.type) || item.type === "item";

/** Which end of the menu takes the focus when it opens */
type OpeningItem = "first" | "last";

/**
 * Dropdown menu — popover based list of actions.
 * The menu follows the WAI-ARIA menu pattern: the arrow keys, Home and End move between the items,
 * Enter or Space activates the item, Escape closes the menu and returns the focus to the trigger.
 * ArrowDown and ArrowUp on the trigger open the menu with the focus on its first or last item,
 * Tab closes the menu and moves the focus on from the trigger
 */
const DropdownMenu: FC<DropdownMenuProps> = ({
    items,
    trigger,
    position = PopoverPosition.Bottom,
    hideOnOuterClick = true,
    onToggle,
    disabled = false,

    className,
    title,
    data
}) => {
    const [visible, setVisible] = useState(false);

    // The owner can disable the menu in onToggle before an open render is committed.
    const wasOpenRef = useRef(false);

    const onPopoverToggle = useCallback(
        (next: boolean) => {
            if (disabled) {
                return;
            }

            wasOpenRef.current = next;
            setVisible(next);
            onToggle?.(next);
        },
        [disabled, onToggle]
    );

    useEffect(() => {
        if (disabled && wasOpenRef.current) {
            wasOpenRef.current = false;
            onToggle?.(false);
        }
    }, [disabled, onToggle]);

    const onItemClick = useCallback((item: DropdownMenuItem) => {
        wasOpenRef.current = false;
        setVisible(false);

        item.onClick?.();
    }, []);

    const generatedId = useStableId();
    const menuRef = useElementRef<HTMLUListElement>();

    // Follow the same item across reordering and fall back when it disappears or becomes disabled.
    const [focusedKey, setFocusedKey] = useState<string>();

    // Which end of the menu takes the focus when it opens: set by the key that opened it
    const openingItemRef = useRef<OpeningItem>("first");

    const { handleKeyDown } = useKeyboardNavigation({
        containerRef: menuRef,
        itemSelector,
        orientation: "vertical",
        loop: true
    });

    const focusItem = useCallback(
        (position: OpeningItem) => {
            const enabledItems = menuRef.current?.querySelectorAll<HTMLElement>(enabledItemSelector);

            if (isNullish(enabledItems) || enabledItems.length === 0) {
                return;
            }

            const item = position === "last" ? enabledItems[enabledItems.length - 1] : enabledItems[0];

            item?.focus({ preventScroll: true });
        },
        [menuRef]
    );

    // The focus goes to the first enabled item when the menu opens
    useEffect(() => {
        if (visible) {
            focusItem(openingItemRef.current);
            openingItemRef.current = "first";
        }
    }, [visible, focusItem]);

    // ArrowDown on the trigger opens the menu and brings the focus to its first item, ArrowUp — to the last one
    const onTriggerKeyDown = useCallback(
        (event: KeyboardEvent<HTMLDivElement>) => {
            if (disabled || (event.key !== "ArrowDown" && event.key !== "ArrowUp")) {
                return;
            }

            event.preventDefault();

            const openingItem: OpeningItem = event.key === "ArrowDown" ? "first" : "last";

            if (visible) {
                focusItem(openingItem);
            } else {
                openingItemRef.current = openingItem;
                onPopoverToggle(true);
            }
        },
        [disabled, visible, focusItem, onPopoverToggle]
    );

    const clickableItems = useMemo(() => items.filter(isClickable), [items]);
    const focusedItem = useMemo(
        () => clickableItems.find((item) => item.key === focusedKey && !item.disabled),
        [clickableItems, focusedKey]
    );
    useEffect(() => {
        if (
            visible &&
            focusedKey !== undefined &&
            !focusedItem &&
            (document.activeElement === document.body || menuRef.current?.contains(document.activeElement))
        ) {
            focusItem("first");
        }
    }, [visible, focusedKey, focusedItem, focusItem, menuRef]);

    // Do not reopen the menu when the lock is lifted.
    if (disabled && visible) {
        setVisible(false);
    }

    // Reference the control itself so a button with only an aria-label also names the menu.
    const host =
        isValidElement<{ id?: string; "aria-labelledby"?: string }>(trigger) && typeof trigger.type === "string" ? trigger : undefined;
    const triggerId = host?.props.id || generatedId;
    const labelledBy = host ? host.props["aria-labelledby"] || triggerId : undefined;
    const menuLabel = typeof trigger === "string" ? trigger : title?.trim() || "Actions";

    const tabStop = focusedItem ?? clickableItems[getTabStopIndex(clickableItems)];

    const renderItem = (item: DropdownMenuItem): ReactNode => {
        switch (item.type) {
            case "separator":
                return (
                    <li
                        key={item.key}

                        role="presentation"
                    >
                        <hr />
                    </li>
                );

            case "header":
                return (
                    <li
                        key={item.key}

                        role="presentation"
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
                        isTabStop={item === tabStop}
                        onFocus={() => setFocusedKey(item.key)}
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
            <Popover.Trigger popupRole="menu" onKeyDown={onTriggerKeyDown}>
                {host ? cloneElement(host, { id: triggerId }) : trigger}
            </Popover.Trigger>
            <Popover.Content className="bbr-dropdown-menu__container">
                <ul
                    role="menu"
                    aria-labelledby={labelledBy}
                    aria-label={host ? undefined : menuLabel}

                    ref={menuRef}
                    onKeyDown={handleKeyDown}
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

    /** Whether the item is the one that stays in the Tab order */
    isTabStop: boolean;

    /** Called when the item takes the focus */
    onFocus: () => void;

    /** Called when the item is activated */
    onClick: (item: DropdownMenuItem) => void;
};

/** A single clickable dropdown menu entry */
const MenuItem: FC<MenuItemProps> = ({ item, isTabStop, onFocus, onClick }) => {
    const elClassName = getClassName(["bbr-dropdown-menu__item", item.disabled ? "is-disabled" : ""]);

    const onKeyDown = useCallback(
        (event: KeyboardEvent<HTMLAnchorElement>) => {
            if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                onClick(item);
            }
        },
        [item, onClick]
    );

    return (
        <li role="presentation">
            <a
                role="menuitem"
                title={item.title}
                className={elClassName}
                aria-disabled={item.disabled}
                tabIndex={item.disabled || !isTabStop ? -1 : 0}

                onFocus={item.disabled ? undefined : onFocus}
                onKeyDown={item.disabled ? undefined : onKeyDown}
                onClick={item.disabled ? undefined : () => onClick(item)}
            >
                {item.icon ? (
                    <span className="icon">
                        <Icon {...item.icon} />
                    </span>
                ) : null}
                <span>{item.label}</span>
            </a>
        </li>
    );
};

export default DropdownMenu;
