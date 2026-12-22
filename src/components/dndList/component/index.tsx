/* eslint-disable custom/functional-component-definition */ // Rule disabled: Generic component required
import { type DragEvent, type FocusEvent, type KeyboardEvent, type ReactElement, useEffect, useMemo, useState } from "react";

import { getClassName } from "@bodynarf/utils";

import { mapDataAttributes } from "@bbr/utils";
import { focusElement, useElementRef, useIsomorphicLayoutEffect, useStableId } from "@bbr/hooks";
import Icon from "@bbr/components/icon";

import "../../../styles/tokens.scss";
import "./style.scss";

import type { DndListItem, DndListProps } from "../types";

/** Bootstrap icon used as the default drag handle. */
const HANDLE_ICON_NAME = "grip-vertical";

/**
 * Move an element within an array from one index to another, returning a new array.
 * @param items Source array (not mutated).
 * @param from Index of the element to move.
 * @param to Target index to insert the element at.
 * @returns A new array with the element moved.
 */
const arrayMove = <TItem,>(items: TItem[], from: number, to: number): TItem[] => {
    if (from === to || from < 0 || to < 0 || from >= items.length || to >= items.length) {
        return items;
    }

    const next = items.slice();
    const [moved] = next.splice(from, 1);

    next.splice(to, 0, moved!);

    return next;
};

/** Keyboard move in progress: the lifted item and the position it is moved to */
type KeyboardMove = {
    fromId: DndListItem["id"];

    toIndex: number;
};

/**
 * Drag-and-drop list that reorders its items via native HTML5 DnD.
 * With `withHandle` a drag starts from the handle only, the rest of the item stays plain content.
 * From the keyboard Space lifts the focused item, the arrows move it, Space drops it, Escape cancels the move
 */
const DndList = <T extends DndListItem>({
    items,
    children,
    onReorder,
    withHandle = false,

    className,
    title,
    data
}: DndListProps<T>): ReactElement => {
    const [draggedId, setDraggedId] = useState<T["id"] | null>(null);
    const [dragOverId, setDragOverId] = useState<T["id"] | null>(null);
    const [keyboardMove, setKeyboardMove] = useState<KeyboardMove | null>(null);
    const [announcement, setAnnouncement] = useState("");
    // The item whose handle is pressed: until the press ends, only this one can be dragged by the handle
    const [armedId, setArmedId] = useState<T["id"] | null>(null);
    const instructionsId = useStableId();
    const statusId = useStableId();
    const containerRef = useElementRef<HTMLDivElement>();

    const fromIndex = useMemo(
        () => (keyboardMove === null ? -1 : items.findIndex((item) => item.id === keyboardMove.fromId)),
        [items, keyboardMove]
    );

    // While a keyboard move is in progress the list is shown in the order that is applied on drop
    const displayItems = useMemo(
        () => (keyboardMove !== null && fromIndex !== -1 ? arrayMove(items, fromIndex, keyboardMove.toIndex) : items),
        [items, keyboardMove, fromIndex]
    );

    // A press on the handle that ended without a drag disarms the item, wherever the pointer was released
    useEffect(() => {
        if (armedId === null) {
            return;
        }

        const disarm = (): void => setArmedId(null);

        window.addEventListener("mouseup", disarm);

        return () => window.removeEventListener("mouseup", disarm);
    }, [armedId]);

    // The list is re-ordered after every arrow. Moving the element in the DOM can make the browser drop
    // the focus: the lifted item takes it back. A focus that went to another element is left there
    useIsomorphicLayoutEffect(() => {
        if (keyboardMove === null || fromIndex === -1 || document.activeElement !== document.body) {
            return;
        }

        focusElement(containerRef.current?.querySelector<HTMLElement>(".bbr-dnd-list__item.is-lifted"));
    }, [keyboardMove, fromIndex, containerRef]);

    // The lifted item is gone from the list: there is nothing left to move
    if (keyboardMove !== null && fromIndex === -1) {
        setKeyboardMove(null);
    }

    // The lifted item has lost the focus: the move is cancelled, the list returns to its order
    const onItemBlur = (id: T["id"]) => (event: FocusEvent<HTMLDivElement>) => {
        if (keyboardMove?.fromId !== id || event.currentTarget.contains(event.relatedTarget)) {
            return;
        }

        const element = event.currentTarget;

        // The decision waits for the end of the current task: after a re-order the item gets the focus back there
        queueMicrotask(() => {
            if (document.activeElement !== element) {
                setKeyboardMove(null);
                setAnnouncement("Move cancelled.");
            }
        });
    };

    const onItemKeyDown = (id: T["id"]) => (event: KeyboardEvent<HTMLDivElement>) => {
        // The key belongs to a nested control: it acts on its own
        if (event.target !== event.currentTarget) {
            return;
        }

        const currentIndex = displayItems.findIndex((item) => item.id === id);

        if (currentIndex === -1) {
            return;
        }

        if (keyboardMove === null) {
            if (event.key === " ") {
                event.preventDefault();

                setKeyboardMove({ fromId: id, toIndex: currentIndex });
                setAnnouncement("Item lifted. Use the up and down arrow keys to move it, Space to drop it, Escape to cancel.");
            }

            return;
        }

        if (keyboardMove.fromId !== id) {
            return;
        }

        switch (event.key) {
            case "ArrowUp":
            case "ArrowDown": {
                event.preventDefault();

                const toIndex =
                    event.key === "ArrowUp" ? Math.max(0, keyboardMove.toIndex - 1) : Math.min(items.length - 1, keyboardMove.toIndex + 1);

                setKeyboardMove({ fromId: id, toIndex });
                setAnnouncement(`Item at position ${toIndex + 1} of ${items.length}.`);
                break;
            }
            case " ":
                event.preventDefault();

                if (keyboardMove.toIndex !== fromIndex) {
                    onReorder(displayItems);
                }

                setKeyboardMove(null);
                setAnnouncement(keyboardMove.toIndex === fromIndex ? "Item is back at its place." : "Item dropped.");
                break;
            case "Escape":
                setKeyboardMove(null);
                setAnnouncement("Move cancelled.");
                break;
            default:
                break;
        }
    };

    const onItemDragStart = (id: T["id"]) => (event: DragEvent<HTMLDivElement>) => {
        setDraggedId(id);

        // Firefox starts no drag without the data of `dataTransfer`
        event.dataTransfer.setData("text/plain", String(id));
        event.dataTransfer.effectAllowed = "move";
    };

    const onItemDragOver = (id: T["id"]) => (event: DragEvent<HTMLDivElement>) => {
        event.preventDefault();

        if (draggedId === null) {
            return;
        }

        setDragOverId(draggedId === id ? null : id);

        event.dataTransfer.dropEffect = "move";
    };

    /** The target is the item that got the drop: a drop outside the items never reorders whatever item was hovered last */
    const onItemDrop = (id: T["id"]) => (event: DragEvent<HTMLDivElement>) => {
        event.preventDefault();

        if (draggedId !== null && draggedId !== id) {
            const from = items.findIndex((item) => item.id === draggedId);
            const to = items.findIndex((item) => item.id === id);

            if (from !== -1 && to !== -1) {
                onReorder(arrayMove(items, from, to));
            }
        }

        setDraggedId(null);
        setDragOverId(null);
    };

    const onItemDragEnd = () => {
        setDraggedId(null);
        setDragOverId(null);
        setArmedId(null);
    };

    const containerClassName = getClassName([
        "bbr-dnd-list",
        draggedId !== null || keyboardMove !== null ? "is-drag-active" : "",
        className
    ]);

    const dataAttributes = mapDataAttributes(data);

    return (
        <div
            {...dataAttributes}

            title={title}
            ref={containerRef}
            className={containerClassName}
        >
            <span id={instructionsId} className="is-sr-only">
                Press Space to lift an item, move it with the up and down arrow keys, press Space again to drop it or Escape to cancel.
            </span>
            <span id={statusId} aria-live="polite" className="is-sr-only">
                {announcement}
            </span>

            {displayItems.map((item, index) => {
                const itemId = item.id;

                const itemClassName = getClassName([
                    "bbr-dnd-list__item",
                    withHandle ? "has-handle" : "",
                    draggedId === itemId ? "is-dragging" : "",
                    keyboardMove?.fromId === itemId ? "is-lifted" : "",
                    dragOverId === itemId ? "is-drag-over" : ""
                ]);

                return (
                    <div
                        key={itemId}

                        tabIndex={0}
                        className={itemClassName}
                        onDragEnd={onItemDragEnd}
                        onDrop={onItemDrop(itemId)}
                        onBlur={onItemBlur(itemId)}
                        aria-describedby={instructionsId}
                        onKeyDown={onItemKeyDown(itemId)}
                        onDragOver={onItemDragOver(itemId)}
                        onDragStart={onItemDragStart(itemId)}
                        draggable={!withHandle || armedId === itemId}
                    >
                        {withHandle ? (
                            // eslint-disable-next-line jsx-a11y/no-static-element-interactions -- a mouse target only: from the keyboard the whole item is lifted
                            <span className="bbr-dnd-list__handle" onMouseDown={() => setArmedId(itemId)}>
                                <Icon name={HANDLE_ICON_NAME} />
                            </span>
                        ) : null}
                        {children(item, index)}
                    </div>
                );
            })}
        </div>
    );
};

export default DndList;
