import { CSSProperties, Children, FC, isValidElement, ReactNode, useCallback, useMemo, useState } from "react";

import { getClassName, isNotNullish, isNullish } from "@bodynarf/utils";

import { useMergeRefs, useOverlay } from "@bbr/hooks";
import { getSizeValue, mapDataAttributes } from "@bbr/utils";
import Card from "@bbr/components/card";

import "../../../styles/tokens.scss";
import "./style.scss";

import { FloatingWindowContext, FloatingWindowSlot } from "./context";
import { FloatingWindowProps } from "..";
import FloatingWindowBody from "../components/body";
import FloatingWindowClose from "../components/close";
import FloatingWindowHeader from "../components/header";
import { useDraggableWindow } from "./useDraggableWindow";

/** A window does not cover the page: it takes the Escape key only, the keys pressed on the page stay theirs */
const handledKeys: ReadonlyArray<string> = ["Escape"];

/** Draggable window pinned to the viewport */
const FloatingWindow: FC<FloatingWindowProps> = ({
    children,
    title,
    axis,
    closeLabel = "Close",
    enabled = true,
    index = 111,
    width,
    initialPosition,
    constrainOffset = 0,
    constrainToViewport = true,
    dragHandleSelector,
    excludeDragHandleSelector,
    onClose,

    className, data,
}) => {
    const {
        ref, position, isDragging,
        onPointerDown, onPointerMove, onPointerUp, onPointerCancel,
    } = useDraggableWindow({
        axis,
        enabled,
        initialPosition,
        constrainOffset,
        constrainToViewport,
        dragHandleSelector,
        excludeDragHandleSelector,
    });

    // The key reaches the handler only while the window is the top overlay
    const handleKeyDown = useCallback((event: KeyboardEvent) => {
        if (event.key === "Escape") {
            onClose?.();
        }
    }, [onClose]);

    // Without the handler the window takes no keys: they stay with the overlays below it
    const { overlayRef, renderPortal } = useOverlay<HTMLDivElement>({
        open: true,
        returnFocus: true,
        zIndex: index,
        onKeyDown: isNotNullish(onClose) ? handleKeyDown : undefined,
        handledKeys,
    });

    const elementRef = useMergeRefs([ref, overlayRef]);

    const [slots, setSlots] = useState<Record<FloatingWindowSlot, boolean>>({ body: false, header: false });

    const registerSlot = useCallback((slot: FloatingWindowSlot, isRegistered: boolean) => {
        setSlots(previous => previous[slot] === isRegistered ? previous : { ...previous, [slot]: isRegistered });
    }, []);

    const contextValue = useMemo(
        () => ({ closeLabel, onClose, registerSlot }),
        [closeLabel, onClose, registerSlot],
    );

    const elClassName = getClassName([
        "bbr-floating-window",
        "card",
        enabled && isNullish(dragHandleSelector) ? "is-draggable" : "",
        isDragging ? "is-dragging" : "",
        className,
    ]);

    const dataAttributes = mapDataAttributes(data);

    const elStyle = {
        ...position,
        "--bbr-floating-window-width": getSizeValue(width, "px"),
    } as CSSProperties;

    let header: ReactNode = undefined;
    let hasBody = false;
    const content: Array<ReactNode> = [];

    Children.forEach(children, child => {
        if (isValidElement(child) && child.type === FloatingWindowHeader) {
            header = child;
            return;
        }

        hasBody ||= isValidElement(child) && child.type === FloatingWindowBody;
        content.push(child);
    });

    // A slot nested into other elements is not found among the children: it reports itself through the context
    const hasHeader = isNotNullish(header) || slots.header;
    hasBody ||= slots.body;

    return renderPortal(
        <FloatingWindowContext.Provider value={contextValue}>
            {/* A floating window does not block the page, so it is not `aria-modal` */}
            <div
                {...dataAttributes}

                role="dialog"
                style={elStyle}
                ref={elementRef}
                aria-label={title}
                className={elClassName}

                onPointerUp={onPointerUp}
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerCancel={onPointerCancel}
            >
                {hasHeader
                    ? header
                    : (
                        <Card.Header className="bbr-floating-window__header is-unselectable">
                            <p className="card-header-title">
                                {title}
                            </p>

                            {isNotNullish(onClose)
                                ? <span className="card-header-icon">
                                    <FloatingWindowClose />
                                  </span>
                                : null}
                        </Card.Header>
                    )}

                {hasBody || content.length === 0
                    ? content
                    : (
                        <Card.Body>
                            {content}
                        </Card.Body>
                    )}
            </div>
        </FloatingWindowContext.Provider>,
    );
};

export default FloatingWindow;
