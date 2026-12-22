import { type FocusEvent as ReactFocusEvent, type HTMLAttributes, type MouseEvent as ReactMouseEvent, useCallback } from "react";

/** Parameters of {@link useHoverFocus} */
export type HoverFocusParams = {
    /** Whether the element is one of those that keep the layer open */
    isInside: (element: EventTarget | null) => boolean;

    /** Whether the pointer is over one of them right now */
    isHovered: () => boolean;

    /** The pointer came to one of them or the keyboard focus came to one of them */
    onEnter: () => void;

    /** The pointer left them all and the keyboard focus is outside of them */
    onLeave: () => void;

    /**
     * The keyboard focus left them all and the pointer is over none of them.
     * Without it `onLeave` is called, as when the pointer leaves
     */
    onFocusLeave?: () => void;
};

/** Mouse and focus handlers of the elements that keep a hover-opened layer open */
export type HoverFocusHandlers = Required<Pick<HTMLAttributes<HTMLElement>, "onMouseEnter" | "onMouseLeave" | "onFocus" | "onBlur">>;

/**
 * Mouse and focus handlers for the elements that keep a hover-opened layer open.
 * Attach them to every such element: the layer is left only when the pointer
 * and the keyboard focus are outside of all of them at once
 *
 * @param params - Elements that keep the layer open and what to do on entering and leaving them
 * @returns Handlers for the `onMouseEnter`, `onMouseLeave`, `onFocus` and `onBlur` attributes
 */
export const useHoverFocus = ({ isInside, isHovered, onEnter, onLeave, onFocusLeave = onLeave }: HoverFocusParams): HoverFocusHandlers => {
    const onMouseLeave = useCallback(
        (event: ReactMouseEvent<HTMLElement>) => {
            // React names the window as the place the cursor went to when it leaves every React root, and the window is not a node
            const isPointerInside = event.relatedTarget instanceof Node && isInside(event.relatedTarget);
            const isFocusInside = isInside(document.activeElement);

            if (!isPointerInside && !isFocusInside) {
                onLeave();
            }
        },
        [isInside, onLeave]
    );

    const onBlur = useCallback(
        (event: ReactFocusEvent<HTMLElement>) => {
            if (!isInside(event.relatedTarget) && !isHovered()) {
                onFocusLeave();
            }
        },
        [isHovered, isInside, onFocusLeave]
    );

    return { onMouseEnter: onEnter, onMouseLeave, onFocus: onEnter, onBlur };
};
