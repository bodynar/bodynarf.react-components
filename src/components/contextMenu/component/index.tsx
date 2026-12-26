import {
    Children,
    cloneElement,
    type CSSProperties,
    type FC,
    type HTMLAttributes,
    isValidElement,
    type KeyboardEvent as ReactKeyboardEvent,
    type MouseEvent as ReactMouseEvent,
    type ReactNode,
    useCallback,
    useEffect,
    useMemo,
    useRef,
    useState
} from "react";

import { getClassName, isNotNullish, isNullish } from "@bodynarf/utils";

import {
    getTabStopIndex,
    moveFocusByTabFrom,
    useAnchoredPosition,
    useComponentOutsideClick,
    useElementRef,
    useKeyboardNavigation,
    useMergeRefs,
    useOverlay
} from "@bbr/hooks";
import { getClickableElementProps, mapDataAttributes } from "@bbr/utils";
import Icon from "@bbr/components/icon";

import "../../../styles/tokens.scss";
import "./style.scss";

import type { ContextMenuProps } from "../types";

/** Point of the viewport the menu is opened at */
type AnchorPoint = { x: number; y: number };

/** Elements that take the focus by themselves */
const focusableTags: ReadonlyArray<string> = ["a", "button", "input", "select", "textarea", "area", "audio", "video", "iframe", "summary"];

const menuSelector = ".bbr-context-menu__dropdown";
const itemSelector = ".bbr-context-menu__item";

/**
 * Gives the element a place in the Tab order when it cannot take the focus by itself,
 * so that the menu can be opened on it from the keyboard
 */
const withFocusableTrigger = (child: ReactNode): ReactNode => {
    if (
        !isValidElement<HTMLAttributes<HTMLElement>>(child) ||
        typeof child.type !== "string" ||
        focusableTags.includes(child.type) ||
        !isNullish(child.props.tabIndex)
    ) {
        return child;
    }

    const { className, onClick, onKeyDown } = child.props;

    const focusProps: HTMLAttributes<HTMLElement> = !isNullish(onClick)
        ? getClickableElementProps<HTMLElement>({ onKeyDown })
        : { tabIndex: 0 };

    return cloneElement(child, {
        ...focusProps,
        className: getClassName([className, "bbr-context-menu__trigger"])
    });
};

/** Attaches a right-click context menu to its children */
const ContextMenu: FC<ContextMenuProps> = ({
    items,
    children,
    disabled = false,
    ariaLabel,

    className,
    title,
    data
}) => {
    const wrapperRef = useElementRef<HTMLDivElement>();
    const menuRef = useElementRef<HTMLDivElement>();

    // The element the menu was opened on: the Tab key moves the focus on from it
    const triggerElementRef = useRef<HTMLElement | null>(null);

    // The items that take the focus. The index of a tab stop is taken among them: dividers do not take it
    const menuItems = useMemo(() => items.filter((item) => item.label), [items]);

    // Index of every item among the menu items; a divider has none
    const itemIndexes = useMemo(() => {
        const indexes = new Map<ContextMenuProps["items"][number], number>();

        menuItems.forEach((item, index) => indexes.set(item, index));

        return indexes;
    }, [menuItems]);

    const [anchorPoint, setAnchorPoint] = useState<AnchorPoint | undefined>();
    const [tabStopIndex, setTabStopIndex] = useState(() => getTabStopIndex(menuItems));

    const close = useCallback(() => {
        setAnchorPoint(undefined);
    }, []);

    const openMenu = useCallback(
        (point: AnchorPoint) => {
            setTabStopIndex(getTabStopIndex(menuItems));
            setAnchorPoint(point);
        },
        [menuItems]
    );

    const openMenuOn = useCallback(
        (element: EventTarget | null, point: AnchorPoint) => {
            triggerElementRef.current = element instanceof HTMLElement ? element : null;

            openMenu(point);
        },
        [openMenu]
    );

    const handleItemClick = useCallback(
        (handler?: () => void) => {
            close();
            handler?.();
        },
        [close]
    );

    // Brings the focus to the item that stays in the Tab order; false when the focus is already in the menu
    const focusTabStop = useCallback((): boolean => {
        const menu = menuRef.current;

        if (isNullish(menu) || menu.contains(document.activeElement)) {
            return false;
        }

        menu.querySelector<HTMLElement>(`${itemSelector}[tabindex="0"]`)?.focus({ preventScroll: true });

        return true;
    }, [menuRef]);

    // The index is the one of the items: dividers do not match the item selector
    const handleFocusItem = useCallback((...[, index]: [HTMLElement, number]) => {
        setTabStopIndex(index);
    }, []);

    // Keys of the top layer: wherever the focus is, Escape closes the menu and the arrows bring the focus into it
    const handleOverlayKeyDown = useCallback(
        (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                close();
            } else if ((event.key === "ArrowDown" || event.key === "ArrowUp") && focusTabStop()) {
                event.preventDefault();
            }
        },
        [close, focusTabStop]
    );

    const { overlayRef, renderPortal } = useOverlay<HTMLDivElement>({
        open: !isNullish(anchorPoint),
        returnFocus: true,
        onKeyDown: handleOverlayKeyDown
    });

    const position = useAnchoredPosition({
        open: !isNullish(anchorPoint),
        anchorRef: wrapperRef,
        floatingRef: menuRef,
        placement: "bottom",
        align: "start",
        anchorPoint,
        offset: 0
    });

    const { handleKeyDown } = useKeyboardNavigation({
        containerRef: menuRef,
        itemSelector,
        orientation: "vertical",
        loop: true,
        onFocusItem: handleFocusItem
    });

    const mergedRef = useMergeRefs([overlayRef, menuRef]);

    const handleMenuKeyDown = useCallback(
        (event: ReactKeyboardEvent<HTMLElement>) => {
            handleKeyDown(event);

            // The menu takes no place in the Tab order: the key closes it and moves the focus on from the trigger
            if (event.key === "Tab") {
                close();
                moveFocusByTabFrom(triggerElementRef.current, event, menuRef.current);
            }
        },
        [handleKeyDown, close, menuRef]
    );

    // The focus goes to the tab stop item once the menu is placed
    useEffect(() => {
        if (!isNullish(anchorPoint) && !isNullish(position)) {
            focusTabStop();
        }
    }, [anchorPoint, position, focusTabStop]);

    // A menu opened at the pointer stays with what was clicked: any scroll closes it, except the scroll of the menu itself
    useEffect(() => {
        if (isNullish(anchorPoint)) {
            return undefined;
        }

        const onScroll = (event: Event): void => {
            if (event.target instanceof Node && menuRef.current?.contains(event.target)) {
                return;
            }

            close();
        };

        document.addEventListener("scroll", onScroll, true);

        return () => document.removeEventListener("scroll", onScroll, true);
    }, [anchorPoint, close, menuRef]);

    useComponentOutsideClick({
        selector: menuSelector,
        enabled: !isNullish(anchorPoint),
        onOutsideClick: close,
        listening: !isNullish(anchorPoint)
    });

    const handleContextMenu = useCallback(
        (event: ReactMouseEvent<HTMLDivElement>) => {
            if (disabled) {
                return;
            }

            event.preventDefault();

            // React also bubbles events from the portalled menu to this wrapper.
            if (event.target instanceof Node && event.currentTarget.contains(event.target)) {
                openMenuOn(event.target, { x: event.clientX, y: event.clientY });
            }
        },
        [disabled, openMenuOn]
    );

    // Shift+F10 or the context menu key opens the menu under the focused element
    const handleWrapperKeyDown = useCallback(
        (event: ReactKeyboardEvent<HTMLDivElement>) => {
            if (disabled || (event.key !== "ContextMenu" && !(event.shiftKey && event.key === "F10"))) {
                return;
            }

            event.preventDefault();

            if (!(event.target instanceof Node) || !event.currentTarget.contains(event.target)) {
                return;
            }

            const targetRect = event.target instanceof HTMLElement ? event.target.getBoundingClientRect() : undefined;

            openMenuOn(event.target, { x: targetRect?.left ?? 0, y: targetRect?.bottom ?? 0 });
        },
        [disabled, openMenuOn]
    );

    const dataAttributes = mapDataAttributes(data);

    const wrapperClassName = getClassName(["bbr-context-menu", className]);

    const isPositioned = !isNullish(position);

    // Hidden until the first measurement: the menu is placed by the layout effect of the hook
    const menuStyle: CSSProperties = {
        top: position?.top ?? anchorPoint?.y ?? 0,
        left: position?.left ?? anchorPoint?.x ?? 0,
        maxHeight: position?.maxHeight ?? undefined,
        visibility: isPositioned ? "visible" : "hidden"
    };

    return (
        <div
            {...dataAttributes}

            title={title}
            ref={wrapperRef}

            className={wrapperClassName}
            onKeyDown={handleWrapperKeyDown}
            onContextMenu={handleContextMenu}
        >
            {disabled ? children : Children.map(children, withFocusableTrigger)}

            {isNotNullish(anchorPoint)
                ? renderPortal(
                      <div
                          ref={mergedRef}

                          role="menu"
                          onKeyDown={handleMenuKeyDown}

                          aria-label={ariaLabel}

                          style={menuStyle}
                          className="bbr-context-menu__dropdown dropdown-content"
                      >
                          {items.map((item) => {
                              if (!item.label) {
                                  return (
                                      <hr
                                          key={item.key}

                                          className="dropdown-divider"
                                      />
                                  );
                              }

                              const { onKeyDown } = getClickableElementProps<HTMLAnchorElement>({ disabled: item.disabled });

                              return (
                                  <a
                                      key={item.key}

                                      onKeyDown={onKeyDown}
                                      aria-disabled={item.disabled || undefined}

                                      role="menuitem"
                                      tabIndex={itemIndexes.get(item) === tabStopIndex ? 0 : -1}
                                      onClick={item.disabled ? undefined : () => handleItemClick(item.onClick)}

                                      className={getClassName(["bbr-context-menu__item", item.disabled ? "is-disabled" : ""])}
                                  >
                                      {item.icon ? <Icon name={item.icon} className="bbr-context-menu__icon" /> : null}
                                      {item.label}
                                  </a>
                              );
                          })}
                      </div>
                  )
                : null}
        </div>
    );
};

export default ContextMenu;
