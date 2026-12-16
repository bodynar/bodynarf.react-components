import {
    Children, CSSProperties, FC, HTMLAttributes, MouseEvent, ReactNode, isValidElement, useCallback, useMemo, useState,
} from "react";

import { getClassName, isNotNullish, isNullish } from "@bodynarf/utils";

import { getClickableElementProps, getInertAttributes, mapDataAttributes } from "@bbr/utils";
import {
    getTabbableElements, useAnchoredPosition, useComponentOutsideClick, useDelayedVisibility, useElementRef,
    useHoverFocus, useIsomorphicLayoutEffect, useMergeRefs, useOverlay, useStableId, useTimeout,
} from "@bbr/hooks";

import "../../../styles/tokens.scss";
import "./style.scss";

import { TooltipAnimation, TooltipCloseOn, TooltipPosition, TooltipProps } from "..";
import TooltipContent from "../components/content";
import TooltipHint from "../components/hint";
import { TooltipContext, TooltipContextValue } from "./context";

/** Gap between the target and the box: the arrow spans it */
const tooltipOffset = 6;

/** A hint takes the Escape key only: the keys pressed in the page or in the dialog below it stay theirs */
const handledKeys: ReadonlyArray<string> = ["Escape"];

const doNothing = (): void => undefined;

/** Tooltip component */
const Tooltip: FC<TooltipProps> = ({
    children,
    position = TooltipPosition.Top,
    animation = TooltipAnimation.Fade,
    closeOn = TooltipCloseOn.MouseLeave,
    openDelay = 0,
    closeDelay = 80,
    lifetime,
    visible: controlledVisible,
    onToggle,

    className, title, data,
}) => {
    const isControlled = isNotNullish(controlledVisible);
    const isClosableByLeaving = closeOn === TooltipCloseOn.MouseLeave;
    const isClickable = closeOn === TooltipCloseOn.OutsideClick;

    // Nothing closes a manual tooltip by itself, so nothing opens it either: without `visible` it is never shown
    const isSelfOpened = isControlled || closeOn !== TooltipCloseOn.Manual;

    const wrapperId = useStableId();
    const contentId = useStableId();

    const wrapperRef = useElementRef<HTMLDivElement>();
    const [boxHost, setBoxHost] = useState<HTMLDivElement | null>(null);

    // Whether something inside the wrapper takes the focus by itself
    const [hasTabbableContent, setHasTabbableContent] = useState(false);

    useIsomorphicLayoutEffect(() => {
        if (!isClickable) {
            return;
        }

        const wrapper = wrapperRef.current;

        setHasTabbableContent(!isNullish(wrapper) && getTabbableElements(wrapper).length > 0);
    }, [isClickable, wrapperRef, children]);

    const { visible: internalVisible, show, hide, scheduleHide, cancel } = useDelayedVisibility(
        { openDelay, closeDelay },
        onToggle,
    );

    const visible = useMemo(
        () => isControlled ? controlledVisible! : internalVisible,
        [isControlled, controlledVisible, internalVisible],
    );

    const onKeyDown = useCallback((event: KeyboardEvent) => {
        if (event.key === "Escape") {
            hide();
        }
    }, [hide]);

    const { isReady, overlayRef, renderPortal } = useOverlay<HTMLDivElement>({ open: visible, onKeyDown, handledKeys });
    const boxRef = useMergeRefs([overlayRef], setBoxHost);

    const placement = useAnchoredPosition({
        open: visible && isReady,
        anchorRef: wrapperRef,
        floatingRef: overlayRef,
        placement: position,
        offset: tooltipOffset,
    });

    useComponentOutsideClick({
        selector: `#${wrapperId}, #${contentId}`,
        enabled: visible && closeOn === TooltipCloseOn.OutsideClick,
        onOutsideClick: hide,
        listening: true,
    });

    useTimeout(hide, visible && isNotNullish(lifetime) ? lifetime : null);

    const isInside = useCallback(
        (element: EventTarget | null): boolean =>
            !!wrapperRef.current?.contains(element as Node | null)
            || !!overlayRef.current?.contains(element as Node | null),
        [overlayRef, wrapperRef],
    );

    const isHovered = useCallback(
        (): boolean => !!wrapperRef.current?.matches(":hover") || !!overlayRef.current?.matches(":hover"),
        [overlayRef, wrapperRef],
    );

    const { onMouseEnter, onMouseLeave, onFocus, onBlur } = useHoverFocus({
        isInside,
        isHovered,
        onEnter: isSelfOpened
            ? visible ? cancel : show
            : doNothing,
        onLeave: isClosableByLeaving
            ? visible ? scheduleHide : cancel
            : doNothing,
        // A tooltip closed by a click outside is closed by the focus leaving it too: by the Tab key nothing else closes it
        onFocusLeave: isClickable
            ? visible ? hide : cancel
            : undefined,
    });

    // Shown means visible and already measured: until then the box stays hidden
    const isShown = useMemo(() => visible && !isNullish(placement), [visible, placement]);

    const contextValue = useMemo<TooltipContextValue>(
        () => ({ contentId, visible: isShown, boxHost, isInBox: false }),
        [contentId, isShown, boxHost],
    );

    const boxContextValue = useMemo<TooltipContextValue>(
        () => ({ ...contextValue, isInBox: true }),
        [contextValue],
    );

    // A hint found among the children is rendered inside the box; a wrapped one gets there through the context
    let hintSlot: ReactNode = null;

    const wrapperChildren = Children.map(children, child => {
        if (isValidElement(child) && child.type === TooltipHint) {
            hintSlot = child;

            return null;
        }

        return child;
    });

    const dataAttributes = mapDataAttributes(data);

    const wrapperClassName = getClassName([
        "bbr-tooltip",
        className,
    ]);

    // A click on the target opens the tooltip. With nothing focusable inside the target becomes a button
    // of its own: the tooltip opens when it takes the focus, and closes when it leaves it
    const isWrapperInteractive = isClickable && !hasTabbableContent;

    const {
        role, tabIndex, onKeyDown: onButtonKeyDown,
    }: HTMLAttributes<HTMLDivElement> = isWrapperInteractive
        ? getClickableElementProps<HTMLDivElement>()
        : {};

    const targetAttributes = {
        "aria-describedby": isShown ? contentId : undefined,
    };

    const maxHeight = placement?.maxHeight;

    const boxStyle = {
        top: placement?.top,
        left: placement?.left,
        maxHeight: isNullish(maxHeight) ? undefined : `${maxHeight}px`,
        visibility: isShown ? undefined : "hidden",
        "--bbr-tooltip-arrow-offset": isNullish(placement) ? undefined : `${placement.arrowOffset}px`,
    } as CSSProperties;

    // Enter or Space on the target toggles the tooltip. A mouse click only opens it: the focus that the click
    // gives has opened it already, so a second click keeps it open until a click outside
    const onWrapperClick = (event: MouseEvent<HTMLDivElement>): void => {
        if (!visible) {
            show();
        } else if (event.detail === 0) {
            hide();
        } else {
            cancel();
        }
    };

    return (
        <>
            <div
                {...dataAttributes}
                {...targetAttributes}

                role={role}
                title={title}
                id={wrapperId}
                ref={wrapperRef}
                tabIndex={tabIndex}
                onKeyDown={onButtonKeyDown}
                className={wrapperClassName}
                aria-expanded={isWrapperInteractive ? visible : undefined}

                onClick={isClickable ? onWrapperClick : undefined}

                onBlur={onBlur}
                onFocus={onFocus}
                onMouseEnter={onMouseEnter}
                onMouseLeave={onMouseLeave}
            >
                <TooltipContext.Provider value={contextValue}>
                    {wrapperChildren}
                </TooltipContext.Provider>
            </div>
            {renderPortal(
                <TooltipContext.Provider value={boxContextValue}>
                    <TooltipContent

                        {...getInertAttributes(!isShown)}

                        id={contentId}
                        boxRef={boxRef}
                        style={boxStyle}
                        visible={isShown}
                        animation={animation}
                        onMouseEnter={onMouseEnter}
                        onMouseLeave={onMouseLeave}
                        isLimited={!isNullish(maxHeight)}
                        position={placement?.placement ?? position}

                    >
                        {hintSlot}
                    </TooltipContent>
                </TooltipContext.Provider>
            )}
        </>
    );
};

export default Tooltip;
