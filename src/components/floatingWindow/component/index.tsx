import { FC } from "react";

import { getClassName, isNotNullish, isNullish } from "@bodynarf/utils";

import { mapDataAttributes } from "@bbr/utils";
import Card from "@bbr/components/card";

import "./style.scss";

import { FloatingWindowProps } from "..";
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

    const elClassName = getClassName([
        "bbr-floating-window",
        "card",
        enabled && isNullish(dragHandleSelector) ? "is-draggable" : "",
        isDragging ? "is-dragging" : "",
        className,
    ]);

    const dataAttributes = mapDataAttributes(data);

    return (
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
            <Card.Header className="bbr-floating-window__header is-unselectable">
                <p className="card-header-title">
                    {title}
                </p>

                {isNotNullish(onClose)
                    ? <span className="card-header-icon">
                        <button
                            type="button"
                            onClick={onClose}
                            className="delete"
                            aria-label={closeLabel}
                        />
                      </span>
                    : null}
            </Card.Header>

            <Card.Body>
                {children}
            </Card.Body>
        </div>
    );
};

export default FloatingWindow;
