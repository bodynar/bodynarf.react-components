import {
    Children,
    type CSSProperties,
    type FC,
    type FocusEvent as ReactFocusEvent,
    type MouseEvent as ReactMouseEvent,
    type ReactNode,
    isValidElement,
    useCallback,
    useEffect,
    useMemo,
    useRef,
    useState
} from "react";

import { getClassName, isNotNullish, isNullish } from "@bodynarf/utils";

import { mapDataAttributes } from "@bbr/utils";
import {
    getTabbableElements,
    isTabLeaving,
    moveFocusByTabFrom,
    useAnchoredPosition,
    useComponentOutsideClick,
    useDelayedVisibility,
    useElementRef,
    useHoverFocus,
    useIsomorphicLayoutEffect,
    useMergeRefs,
    useOverlay,
    useStableId
} from "@bbr/hooks";

import "../../../styles/tokens.scss";
import "./style.scss";

import { PopoverPosition, type PopoverProps, PopoverTriggerType } from "../types";
import { PopoverContent, PopoverTrigger } from "../components";
import { PopoverContext, type PopoverContextValue } from "./context";
import { focusTrigger } from "./focus";

/** Gap between the trigger and the panel: the arrow spans it */
const panelOffset = 8;

/** Coordinate the panel is kept at until its position is measured */
const offScreenCoordinate = -10000;

/**
 * The shortest delay before a hover popover closes after the cursor leaves it:
 * lets the cursor cross the gap between the trigger and the panel when `closeDelay` is `0`
 */
const minHoverCloseDelay = 100;

/** Popover — floating panel with arbitrary content, opened by a click on the trigger or by hovering it */
// eslint-disable-next-line custom/functional-component-definition
const Popover: FC<PopoverProps> & {
    Trigger: typeof PopoverTrigger;
    Content: typeof PopoverContent;
} = ({
    children,
    position = PopoverPosition.Bottom,
    trigger = PopoverTriggerType.Click,
    openDelay = 0,
    closeDelay = 0,
    width,

    hideOnOuterClick = true,
    visible: controlledVisible,
    onToggle,

    className,
    title,
    data
}) => {
    const isControlled = isNotNullish(controlledVisible);
    const isHover = trigger === PopoverTriggerType.Hover;

    const wrapperId = useStableId();
    const panelId = useStableId();

    const wrapperRef = useElementRef<HTMLDivElement>();
    const triggerRef = useElementRef<HTMLDivElement>();
    const lastFocusedRef = useRef<HTMLElement | null>(null);

    // Set by a keyboard activation of the trigger until the panel takes the focus
    const shouldFocusPanelRef = useRef(false);

    const [panelHost, setPanelHost] = useState<HTMLDivElement | null>(null);

    const {
        visible: internalVisible,
        show,
        hide,
        scheduleHide,
        cancel
    } = useDelayedVisibility(
        {
            openDelay: isHover ? openDelay : 0,
            closeDelay: isHover ? Math.max(closeDelay, minHoverCloseDelay) : 0
        },
        onToggle
    );

    const visible = useMemo(
        () => (isControlled ? controlledVisible! : internalVisible),
        [isControlled, controlledVisible, internalVisible]
    );

    const toggle = useCallback(() => {
        if (isControlled) {
            onToggle?.(!controlledVisible!);
        } else if (internalVisible) {
            hide();
        } else {
            show();
        }
    }, [isControlled, controlledVisible, internalVisible, onToggle, hide, show]);

    const onTriggerClick = useCallback(
        (event: ReactMouseEvent<HTMLDivElement>) => {
            // A click without the mouse — Enter or Space on the trigger — puts the focus into the panel
            shouldFocusPanelRef.current = event.detail === 0;

            toggle();
        },
        [toggle]
    );

    // The Tab key that would leave the panel closes the popover and moves the focus on from the trigger,
    // as if the panel stood right after it
    const onKeyDown = useCallback(
        (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                hide();
            } else if (event.key === "Tab" && !isNullish(panelHost) && isTabLeaving(panelHost, event)) {
                hide();
                moveFocusByTabFrom(triggerRef.current, event, panelHost);
            }
        },
        [hide, panelHost, triggerRef]
    );

    const { isReady, overlayRef, renderPortal } = useOverlay<HTMLDivElement>({ open: visible, onKeyDown });
    const panelRef = useMergeRefs([overlayRef], setPanelHost);

    // Measured once the panel is rendered with its content
    const placement = useAnchoredPosition({
        open: visible && isReady && !isNullish(panelHost),
        anchorRef: triggerRef,
        floatingRef: overlayRef,
        placement: position,
        offset: panelOffset
    });

    useComponentOutsideClick({
        selector: `#${wrapperId}, #${panelId}`,
        enabled: visible,
        onOutsideClick: hide,
        listening: hideOnOuterClick
    });

    const isInside = useCallback(
        (element: EventTarget | null): boolean =>
            !!wrapperRef.current?.contains(element as Node | null) || !!overlayRef.current?.contains(element as Node | null),
        [overlayRef, wrapperRef]
    );

    const isHovered = useCallback(
        (): boolean => !!wrapperRef.current?.matches(":hover") || !!overlayRef.current?.matches(":hover"),
        [overlayRef, wrapperRef]
    );

    const { onMouseEnter, onMouseLeave, onFocus, onBlur } = useHoverFocus({
        isInside,
        isHovered,
        onEnter: visible ? cancel : show,
        onLeave: visible ? scheduleHide : cancel
    });

    const onPanelFocus = useCallback(
        (event: ReactFocusEvent<HTMLDivElement>) => {
            lastFocusedRef.current = event.target as HTMLElement;

            if (isHover) {
                onFocus(event);
            }
        },
        [isHover, onFocus]
    );

    const onPanelBlur = useCallback(
        (event: ReactFocusEvent<HTMLDivElement>) => {
            if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
                lastFocusedRef.current = null;
            }

            if (isHover) {
                onBlur(event);
            }
        },
        [isHover, onBlur]
    );

    // The focus comes back to the trigger when it was inside the panel
    useIsomorphicLayoutEffect(() => {
        if (visible) {
            return;
        }

        shouldFocusPanelRef.current = false;

        const focused = lastFocusedRef.current;

        if (isNullish(focused)) {
            return;
        }

        lastFocusedRef.current = null;
        focusTrigger(triggerRef.current);
    }, [visible, triggerRef]);

    // A popover opened from the keyboard takes the focus into the panel: by the Tab key the panel
    // is not reachable from the trigger, it is rendered at the end of the page
    useEffect(() => {
        const panel = panelHost;

        if (!visible || isNullish(panel) || !shouldFocusPanelRef.current) {
            return;
        }

        shouldFocusPanelRef.current = false;

        // Something inside the panel has already placed the focus, a menu with its first item
        if (!panel.contains(document.activeElement)) {
            getTabbableElements(panel)[0]?.focus({ preventScroll: true });
        }
    }, [visible, panelHost]);

    // The panel is rendered outside of the wrapper: the width variables of the wrapper are copied to it
    useIsomorphicLayoutEffect(() => {
        const panel = overlayRef.current;
        const wrapper = wrapperRef.current;

        if (isNullish(panel) || isNullish(wrapper)) {
            return;
        }

        const wrapperStyle = getComputedStyle(wrapper);

        panel.style.setProperty("--bbr-popover-width", wrapperStyle.getPropertyValue("--bbr-popover-width"));
        panel.style.setProperty("--bbr-popover-min-width", wrapperStyle.getPropertyValue("--bbr-popover-min-width"));
    }, [overlayRef, panelHost, width, wrapperRef]);

    const contextValue = useMemo<PopoverContextValue>(
        () => ({
            triggerRef,
            visible,
            panelId,
            hoverHandlers: isHover ? { onMouseEnter, onMouseLeave, onFocus, onBlur } : {},
            isInPanel: false,
            panelHost,
            onTriggerClick: isHover ? undefined : onTriggerClick
        }),
        [triggerRef, visible, panelId, isHover, onMouseEnter, onMouseLeave, onFocus, onBlur, panelHost, onTriggerClick]
    );

    const panelContextValue = useMemo<PopoverContextValue>(() => ({ ...contextValue, isInPanel: true }), [contextValue]);

    // A content slot found among the children is rendered by the popover inside its panel;
    // a wrapped one gets there through the context
    const isContentSlot = (child: ReactNode): boolean => isValidElement(child) && child.type === PopoverContent;

    const contentSlot: ReactNode = Children.toArray(children).find(isContentSlot) ?? null;

    const wrapperChildren = Children.map(children, (child) => (isContentSlot(child) ? null : child));

    const dataAttributes = mapDataAttributes(data);

    const wrapperClassName = getClassName([
        "bbr-popover",
        `bbr-popover--${position}`,
        isHover ? "bbr-popover--hover" : "",
        visible ? "is-active" : "",
        className
    ]);

    const wrapperStyle = {
        "--bbr-popover-width": typeof width === "number" ? `${width}px` : width,
        "--bbr-popover-min-width": width !== undefined ? "0" : undefined
    } as CSSProperties;

    const maxHeight = placement?.maxHeight;

    const panelClassName = getClassName([
        "bbr-popover__panel",
        isNullish(placement) ? "" : `bbr-popover--${placement.placement}`,
        isHover ? "bbr-popover--hover" : "",
        isNullish(maxHeight) ? "" : "bbr-popover__panel--limited"
    ]);

    // Until the position is measured the panel is kept off the screen
    const panelStyle = {
        top: placement?.top ?? offScreenCoordinate,
        left: placement?.left ?? offScreenCoordinate,
        maxHeight: isNullish(maxHeight) ? undefined : `${maxHeight}px`,
        "--bbr-popover-arrow-offset": isNullish(placement) ? undefined : `${placement.arrowOffset}px`
    } as CSSProperties;

    return (
        <>
            <div
                {...dataAttributes}

                title={title}
                id={wrapperId}
                ref={wrapperRef}
                style={wrapperStyle}
                className={wrapperClassName}

                onBlur={isHover ? onBlur : undefined}
                onFocus={isHover ? onFocus : undefined}
                onMouseEnter={isHover ? onMouseEnter : undefined}
                onMouseLeave={isHover ? onMouseLeave : undefined}
            >
                <PopoverContext.Provider value={contextValue}>{wrapperChildren}</PopoverContext.Provider>
            </div>
            {visible
                ? renderPortal(
                      <PopoverContext.Provider value={panelContextValue}>
                          <div
                              id={panelId}
                              ref={panelRef}
                              style={panelStyle}
                              className={panelClassName}

                              onBlur={onPanelBlur}
                              onFocus={onPanelFocus}
                              onMouseEnter={isHover ? onMouseEnter : undefined}
                              onMouseLeave={isHover ? onMouseLeave : undefined}
                          >
                              <div className="bbr-popover__arrow" />
                              {contentSlot}
                          </div>
                      </PopoverContext.Provider>
                  )
                : null}
        </>
    );
};

Popover.Trigger = PopoverTrigger;
Popover.Content = PopoverContent;

export default Popover;
