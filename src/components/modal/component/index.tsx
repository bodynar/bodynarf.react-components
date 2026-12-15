import { Children, cloneElement, FC, HTMLAttributes, ReactElement, ReactNode, isValidElement, useCallback, useMemo, useState } from "react";

import { getClassName, isNotNullish, isNotNullOrEmpty, isNullish } from "@bodynarf/utils";

import { ElementSize } from "@bbr/types";
import { getClickableElementProps, getSizeClassName, handlesKeysByItself, mapDataAttributes } from "@bbr/utils";
import { useOverlay, useStableId } from "@bbr/hooks";
import Button from "@bbr/components/button";
import Icon from "@bbr/components/icon";

import "../../../styles/tokens.scss";
import "./style.scss";

import { ModalWrapperBodyProps, ModalWrapperProps } from "..";
import ModalWrapperBody, { modalBodyClassName } from "../components/body";
import ModalWrapperFooter from "../components/footer";
import ModalWrapperHeader from "../components/header";
import { ModalWrapperContext, ModalWrapperContextValue, ModalWrapperSlot } from "./context";

const emptyActions: ModalWrapperProps["actions"] = [];

/** Types of `input` that are buttons */
const buttonInputTypes: ReadonlyArray<string> = ["button", "submit", "reset", "image"];

/** Kind of the sub-component, when the node is one placed among the direct children */
const getDirectSlot = (node: ReactNode): ModalWrapperSlot | undefined => {
    if (!isValidElement(node)) {
        return undefined;
    }

    if (node.type === ModalWrapperHeader) {
        return "header";
    } else if (node.type === ModalWrapperBody) {
        return "body";
    } else if (node.type === ModalWrapperFooter) {
        return "footer";
    }

    return undefined;
};

/** Kinds of the sub-components placed among the direct children */
const findDirectSlots = (children: ReactNode): Array<ModalWrapperSlot> => {
    const slots: Array<ModalWrapperSlot> = [];

    Children.forEach(children, child => {
        const slot = getDirectSlot(child);

        if (isNotNullish(slot)) {
            slots.push(slot);
        }
    });

    return slots;
};

/**
 * Children of the compound layout: the content placed outside the sub-components is shown in the body.
 * `ModalWrapper.Body` among the children takes the content in, otherwise the content gets a body of its own
 * at the place of its first item. A slot nested in a wrapper component leaves the children as they are:
 * the free content cannot be told from the wrapper holding the slot
 */
const withContentInBody = (children: ReactNode, hasNestedSlot: boolean): ReactNode => {
    // Flattened into a keyed array: the list is rebuilt around the body
    const nodes = Children.toArray(children);
    const isFree = (node: ReactNode): boolean =>
        isNullish(getDirectSlot(node)) && (typeof node !== "string" || node.trim() !== "");

    const freeNodes = nodes.filter(isFree);

    if (hasNestedSlot || freeNodes.length === 0) {
        return nodes;
    }

    const bodyIndex = nodes.findIndex(node => getDirectSlot(node) === "body");

    if (bodyIndex >= 0) {
        const body = nodes[bodyIndex] as ReactElement<ModalWrapperBodyProps>;

        return nodes.map(node => {
            if (node === body) {
                return cloneElement(
                    body, {},
                    ...nodes.slice(0, bodyIndex).filter(isFree), body.props.children, ...nodes.slice(bodyIndex + 1).filter(isFree),
                );
            }

            return isFree(node) ? null : node;
        });
    }

    const firstFreeIndex = nodes.findIndex(isFree);

    return nodes.map((node, index) => {
        if (index === firstFreeIndex) {
            // A plain section, not `ModalWrapperBody`: a body of the modal itself is not a slot of the content
            return (
                <section
                    key="free-content"

                    className={modalBodyClassName}
                >
                    {freeNodes}
                </section>
            );
        }

        return isFree(node) ? null : node;
    });
};

/**
 * Whether Enter pressed on the element belongs to the element itself: a field takes the key
 * for its value, a button for its own click
 */
const handlesEnterByItself = (target: EventTarget | null): boolean =>
    handlesKeysByItself(target)
    || (target instanceof HTMLElement && (
        target instanceof HTMLButtonElement
        || target.getAttribute("role")?.split(/\s+/).includes("button")
        || (target instanceof HTMLInputElement && buttonInputTypes.includes(target.type))
    ));

/** Modal window wrapper component */
const ModalWrapper: FC<ModalWrapperProps> = ({
    children,
    actions = emptyActions,
    onCloseClick,
    title,
    size = ElementSize.Normal,
    showCloseButton = true,
    showMaximizeButton = false,
    closeOnBackgroundClick = true,
    closeOnEscape = true,
    onEnterPress,
    closeLabel = "Close",
    maximizeLabel = "Maximize",
    restoreLabel = "Restore",
    ariaLabel,

    className, data,
}) => {
    const [isMaximized, setIsMaximized] = useState(false);
    const [registeredSlots, setRegisteredSlots] = useState<Array<ModalWrapperSlot>>([]);
    const headerId = useStableId();

    const toggleMaximize = useCallback(() => {
        setIsMaximized(prev => !prev);
    }, []);

    // The keys reach the handler only while the modal is the top layer
    const handleKeyDown = useCallback((event: KeyboardEvent) => {
        if (event.key === "Escape" && closeOnEscape) {
            onCloseClick();
        } else if (event.key === "Enter" && isNotNullish(onEnterPress) && !handlesEnterByItself(event.target)) {
            onEnterPress();
        }
    }, [closeOnEscape, onCloseClick, onEnterPress]);

    const registerSlot = useCallback((slot: ModalWrapperSlot) => {
        setRegisteredSlots(prev => prev.includes(slot) ? prev : [...prev, slot]);

        // A slot taken out of the modal must not keep naming it or holding its layout
        return () => setRegisteredSlots(prev => prev.filter(item => item !== slot));
    }, []);

    const { overlayRef, renderPortal } = useOverlay<HTMLDivElement>({
        open: true,
        lockScroll: true,
        trapFocus: true,
        initialFocus: "container",
        onKeyDown: handleKeyDown,
    });

    const contextValue = useMemo<ModalWrapperContextValue>(() => {
        const headerControls = showCloseButton || showMaximizeButton
            ? (
                <span className="bbr-modal__header-controls">
                    {!!showMaximizeButton && (
                        <button
                            type="button"
                            onClick={toggleMaximize}
                            className="bbr-modal__maximize"
                            title={isMaximized ? restoreLabel : maximizeLabel}
                            aria-label={isMaximized ? restoreLabel : maximizeLabel}
                        >
                            <Icon name={isMaximized ? "arrows-angle-contract" : "arrows-angle-expand"} />
                        </button>
                    )}
                    {!!showCloseButton && (
                        <button
                            type="button"
                            onClick={onCloseClick}
                            aria-label={closeLabel}
                            className="delete bbr-modal__close"
                        />
                    )}
                </span>
            )
            : null;

        return { onClose: onCloseClick, headerControls, headerId, registerSlot };
    }, [
        closeLabel, headerId, isMaximized, maximizeLabel, onCloseClick,
        registerSlot, restoreLabel, showCloseButton, showMaximizeButton, toggleMaximize,
    ]);

    // A slot among the direct children is seen at once; a wrapped one reports itself through the context
    const directSlots = findDirectSlots(children);
    const hasSlot = (slot: ModalWrapperSlot): boolean => directSlots.includes(slot) || registeredSlots.includes(slot);

    // With a slot the content structures itself: the legacy header, body and footer give way to it
    const isCompound = hasSlot("header") || hasSlot("body") || hasSlot("footer");

    // A slot wrapped in a component is not among the direct children
    const content = withContentInBody(children, registeredSlots.some(slot => !directSlots.includes(slot)));

    const hasLegacyTitle = isNotNullOrEmpty(title);
    const hasLegacyHeader = !isCompound && (hasLegacyTitle || showCloseButton || showMaximizeButton);
    const hasLegacyActions = !isCompound && actions.length > 0;
    const hasAccessibleTitle = hasSlot("header") || (hasLegacyHeader && hasLegacyTitle);

    const elClassName = getClassName([
        "bbr-modal",
        "modal",
        "is-active",
        getSizeClassName(size),
        isMaximized ? "bbr-modal--maximized" : undefined,
        className,
    ]);

    const dataAttributes = mapDataAttributes(data);

    // The backdrop closes the window, from the keyboard too
    const { role, tabIndex, onKeyDown }: HTMLAttributes<HTMLDivElement> = closeOnBackgroundClick
        ? getClickableElementProps<HTMLDivElement>()
        : {};

    return renderPortal(
        <ModalWrapperContext.Provider value={contextValue}>
            <div
                {...dataAttributes}

                className={elClassName}
            >
                <div
                    role={role}
                    tabIndex={tabIndex}
                    onKeyDown={onKeyDown}

                    className="modal-background"
                    onClick={closeOnBackgroundClick ? onCloseClick : undefined}
                    aria-label={closeOnBackgroundClick ? closeLabel : undefined}
                />
                <div
                    tabIndex={-1}
                    role="dialog"
                    ref={overlayRef}

                    aria-modal="true"
                    aria-label={hasAccessibleTitle ? undefined : ariaLabel}
                    aria-labelledby={hasAccessibleTitle ? headerId : undefined}

                    className="modal-card"
                >
                    {isCompound
                        ? content
                        : (
                            <>
                                {!!hasLegacyHeader && (
                                    <header className="modal-card-head">
                                        {!!hasLegacyTitle && (
                                            <p
                                id={headerId}
                                className="modal-card-title"
                                            >
                                                {title}
                                            </p>
                                        )}
                                        {contextValue.headerControls}
                                    </header>
                                )}
                                <section className="modal-card-body">
                                    {children}
                                </section>
                                {!!hasLegacyActions && (
                                    <footer className="modal-card-foot">
                                        {actions.map((buttonProps) => (
                                            <Button
                                                key={buttonProps.caption ?? buttonProps.icon?.className}

                                                {...buttonProps}
                                            />
                                        ))}
                                    </footer>
                                )}
                            </>
                        )}
                </div>
            </div>
        </ModalWrapperContext.Provider>
    );
};

export default ModalWrapper;
