import {
    type FC,
    type HTMLAttributes,
    type KeyboardEvent,
    type ReactElement,
    cloneElement,
    isValidElement,
    useContext,
    useState
} from "react";
import { createPortal } from "react-dom";

import { getClassName, isNullish } from "@bodynarf/utils";

import { getClickableElementProps, mapDataAttributes } from "@bbr/utils";
import { getTabbableElements, useIsomorphicLayoutEffect } from "@bbr/hooks";

import type { PopoverContentProps, PopoverTriggerProps, PopoverTriggerRender } from "../types";
import { PopoverContext, type PopoverTriggerAttributes } from "../component/context";
import { isFocusableElement } from "../component/focus";

/** Popover.Trigger slot — the element that opens the popover */
export const PopoverTrigger: FC<PopoverTriggerProps> = ({ children, popupRole, onKeyDown }) => {
    const context = useContext(PopoverContext);
    const [hasFocusableChild, setHasFocusableChild] = useState(false);

    // The wrapper acts as a button by itself only when nothing inside it takes the keyboard focus
    useIsomorphicLayoutEffect(() => {
        const trigger = context?.triggerRef.current;

        setHasFocusableChild(!isNullish(trigger) && getTabbableElements(trigger).length > 0);
    }, [children, context?.triggerRef]);

    if (isNullish(context)) {
        return children as ReactElement;
    }

    const { triggerRef, visible, panelId, onTriggerClick, hoverHandlers } = context;

    const triggerAttributes: PopoverTriggerAttributes = {
        "aria-expanded": visible,
        "aria-controls": visible ? panelId : undefined,
        "aria-haspopup": popupRole
    };

    // A host element that takes the focus by itself is the control the user works with: it carries the attributes
    const hostChild = isValidElement(children) && typeof children.type === "string" ? children : undefined;
    const isMergedIntoChild = !isNullish(hostChild) && isFocusableElement(hostChild);
    const isRenderProp = typeof children === "function";
    const isButton = !isMergedIntoChild && !isRenderProp && !hasFocusableChild;

    // A function child places the attributes itself: on its own control inside the wrapper
    const content = isRenderProp
        ? (children as PopoverTriggerRender)(triggerAttributes)
        : isMergedIntoChild
          ? cloneElement(hostChild as ReactElement<PopoverTriggerAttributes>, triggerAttributes)
          : children;

    // The wrapper carries the trigger attributes only when it is the control by itself
    const wrapperAttributes = isMergedIntoChild || isRenderProp ? {} : triggerAttributes;

    // The wrapper is the button: Enter and Space on it act as the click on it
    const { onKeyDown: onButtonKeyDown }: HTMLAttributes<HTMLDivElement> = isButton ? getClickableElementProps<HTMLDivElement>() : {};

    const onTriggerKeyDown = (event: KeyboardEvent<HTMLDivElement>): void => {
        onKeyDown?.(event);
        onButtonKeyDown?.(event);
    };

    return (
        <div
            {...hoverHandlers}
            {...wrapperAttributes}

            ref={triggerRef}
            tabIndex={isButton ? 0 : undefined}
            role={isButton ? "button" : undefined}

            onClick={onTriggerClick}
            onKeyDown={onTriggerKeyDown}
            className="bbr-popover__trigger"
        >
            {content}
        </div>
    );
};

/** Popover.Content slot — the floating panel content */
export const PopoverContent: FC<PopoverContentProps> = ({ children, className, title, data }) => {
    const context = useContext(PopoverContext);

    const dataAttributes = mapDataAttributes(data);

    const content = (
        <div
            {...dataAttributes}

            title={title}
            className={getClassName(["bbr-popover__content", className])}
        >
            {children}
        </div>
    );

    // Rendered by the popover inside its panel, or outside of a popover at all: in place
    if (isNullish(context) || context.isInPanel) {
        return content;
    }

    // A wrapped slot gets into the panel through its host
    return isNullish(context.panelHost) ? null : createPortal(content, context.panelHost);
};
