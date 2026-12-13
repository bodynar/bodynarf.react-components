import { Children, FC, isValidElement, ReactNode, useMemo } from "react";

import { getClassName, isNotNullish, isNullish } from "@bodynarf/utils";

import { mapDataAttributes } from "@bbr/utils";
import Card from "@bbr/components/card";

import "./style.scss";

import { FloatingWindowContext } from "./context";
import { FloatingWindowProps } from "..";
import FloatingWindowBody from "../components/body";
import FloatingWindowClose from "../components/close";
import FloatingWindowHeader from "../components/header";
import { useDraggableWindow } from "./useDraggableWindow";

/** Draggable window pinned to the viewport */
const FloatingWindow: FC<FloatingWindowProps> = ({
    children,
    title,
    axis,
    closeLabel = "close",
    enabled = true,
    index = 111,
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
    const contextValue = useMemo(() => ({ closeLabel, onClose }), [closeLabel, onClose]);

    const elClassName = getClassName([
        "bbr-floating-window",
        "card",
        enabled && isNullish(dragHandleSelector) ? "is-draggable" : "",
        isDragging ? "is-dragging" : "",
        className,
    ]);

    const dataAttributes = mapDataAttributes(data);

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

    return (
        <FloatingWindowContext.Provider value={contextValue}>
            <div
                {...dataAttributes}

                ref={ref}
                role="dialog"
                aria-label={title}
                className={elClassName}
                style={{ ...position, zIndex: index }}

                onPointerUp={onPointerUp}
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerCancel={onPointerCancel}
            >
                {header ?? (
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
        </FloatingWindowContext.Provider>
    );
};

export default FloatingWindow;
