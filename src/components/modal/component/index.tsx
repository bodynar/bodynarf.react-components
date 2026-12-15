import { Children, cloneElement, FC, ReactElement, ReactNode, isValidElement, useCallback, useEffect, useMemo, useRef, useState } from "react";

import { getClassName, isNotNullish, isNotNullOrEmpty, isNullish } from "@bodynarf/utils";

import { ElementSize } from "@bbr/types";
import { getSizeClassName, mapDataAttributes } from "@bbr/utils";
import { useEventListener } from "@bbr/hooks";
import Button from "@bbr/components/button";
import Icon from "@bbr/components/icon";

import "./style.scss";

import { ModalWrapperBodyProps, ModalWrapperProps } from "..";
import ModalWrapperBody, { modalBodyClassName } from "../components/body";
import ModalWrapperFooter from "../components/footer";
import ModalWrapperHeader from "../components/header";
import { ModalWrapperContext } from "./context";

const emptyActions: ModalWrapperProps["actions"] = [];

/** Types of `input` that are buttons */
const buttonInputTypes: ReadonlyArray<string> = ["button", "submit", "reset", "image"];

/** Types of `input` that handle no keys of their own */
const plainInputTypes: ReadonlyArray<string> = ["checkbox", "file", "hidden", "color"];

/** Roles of the widgets that move inside their own value or list by the pressed keys */
const selfNavigatingRoles: ReadonlyArray<string> = ["textbox", "searchbox", "combobox", "spinbutton", "slider"];

/**
 * Whether Enter pressed on the element belongs to the element itself: a field takes the key
 * for its value, a button for its own click
 */
const handlesEnterByItself = (target: EventTarget | null): boolean => {
    if (!(target instanceof HTMLElement)) {
        return false;
    }

    if (target instanceof HTMLButtonElement || target instanceof HTMLTextAreaElement || target instanceof HTMLSelectElement) {
        return true;
    }

    if (target.isContentEditable) {
        return true;
    }

    const roles = target.getAttribute("role")?.split(/\s+/) ?? [];

    if (target instanceof HTMLInputElement) {
        return buttonInputTypes.includes(target.type) || !plainInputTypes.includes(target.type);
    }

    return roles.includes("button") || roles.some(role => selfNavigatingRoles.includes(role));
};

/** Kind of the sub-component, when the node is one placed among the direct children */
const getDirectSlot = (node: ReactNode): "header" | "body" | "footer" | undefined => {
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

/**
 * Content of the compound layout: the children placed outside the sub-components are shown in the body,
 * inside `ModalWrapper.Body` when there is one and otherwise in a body of their own at the place
 * of the first free child. The header is left out: the modal renders it on top of the content
 */
const withContentInBody = (children: ReactNode): ReactNode => {
    // Flattened into a keyed array: the list is rebuilt around the body
    const nodes = Children.toArray(children).filter(node => getDirectSlot(node) !== "header");
    const isFree = (node: ReactNode): boolean =>
        isNullish(getDirectSlot(node)) && (typeof node !== "string" || node.trim() !== "");

    const freeNodes = nodes.filter(isFree);

    if (freeNodes.length === 0) {
        return nodes;
    }

    const bodyIndex = nodes.findIndex(node => getDirectSlot(node) === "body");

    if (bodyIndex >= 0) {
        const body = nodes[bodyIndex] as ReactElement<ModalWrapperBodyProps>;

        return nodes.map((node, index) => {
            if (node === body) {
                return cloneElement(
                    body, {},
                    ...nodes.slice(0, index).filter(isFree), body.props.children, ...nodes.slice(index + 1).filter(isFree),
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
    closeLabel = "close",
    maximizeLabel = "Maximize",
    restoreLabel = "Restore",

    className, data,
}) => {
    const [isMaximized, setIsMaximized] = useState(false);

    const modalCardRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        modalCardRef.current?.focus();
    }, []);

    const contextValue = useMemo(() => ({ onClose: onCloseClick }), [onCloseClick]);

    const onBackgroundClick = useCallback(() => {
        if (closeOnBackgroundClick) {
            onCloseClick();
        }
    }, [closeOnBackgroundClick, onCloseClick]);

    const toggleMaximize = useCallback(() => {
        setIsMaximized(prev => !prev);
    }, []);

    const handleKeyDown = useCallback((event: KeyboardEvent) => {
        if (event.key === "Escape" && closeOnEscape) {
            onCloseClick();
        } else if (event.key === "Enter" && isNotNullish(onEnterPress) && !handlesEnterByItself(event.target)) {
            onEnterPress();
        }
    }, [closeOnEscape, onCloseClick, onEnterPress]);

    useEventListener("keydown", handleKeyDown, document);

    // Scan children for compound sub-components
    let slotHeader: ReactNode = null;
    let slotBody: ReactNode = null;
    let slotFooter: ReactNode = null;

    Children.forEach(children, child => {
        if (!isValidElement(child)) { return; }
        if (child.type === ModalWrapperHeader) { slotHeader = child; }
        else if (child.type === ModalWrapperBody) { slotBody = child; }
        else if (child.type === ModalWrapperFooter) { slotFooter = child; }
    });

    // Any of the sub-components turns the compound mode on
    const isCompound = slotHeader !== null || slotBody !== null || slotFooter !== null;

    // The children placed outside the sub-components are shown in the body
    const content = withContentInBody(children);

    const elClassName = getClassName([
        "bbr-modal",
        "modal",
        "is-active",
        getSizeClassName(size),
        isMaximized ? "bbr-modal--maximized" : undefined,
        className,
    ]);

    const dataAttributes = mapDataAttributes(data);

    const hasLegacyTitle = isNotNullOrEmpty(title);
    const hasLegacyActions = actions.length > 0;
    const hasLegacyHeader = hasLegacyTitle || showCloseButton || showMaximizeButton;

    const headerButtons = (
        <span className="bbr-modal__header-controls">
            {!!showMaximizeButton && (
                <Icon
                    onClick={toggleMaximize}
                    className="bbr-modal__maximize"
                    title={isMaximized ? restoreLabel : maximizeLabel}
                    name={isMaximized ? "arrows-angle-contract" : "arrows-angle-expand"}
                />
            )}
            {!!showCloseButton && (
                <button
                    type="button"
                    className="delete"
                    onClick={onCloseClick}
                    aria-label={closeLabel}
                />
            )}
        </span>
    );

    const hasHeaderControls = showCloseButton || showMaximizeButton;

    return (
        <ModalWrapperContext.Provider value={contextValue}>
            <div
                {...dataAttributes}

                className={elClassName}
            >
                <div
                    onClick={onBackgroundClick}
                    className="modal-background"
                />
                <div
                    tabIndex={-1}
                    ref={modalCardRef}
                    className="modal-card"
                >
                    {isCompound
                        ? (
                            <>
                                {slotHeader != null
                                    ? (
                                        <ModalWrapperHeader
                                            {...(slotHeader as ReactElement).props}
                                        >
                                            {(slotHeader as ReactElement).props.children}
                                            {!!hasHeaderControls && headerButtons}
                                        </ModalWrapperHeader>
                                    )
                                    : null
                                }
                                {content}
                            </>
                        )
                        : (
                            <>
                                {!!hasLegacyHeader && (
                                    <header className="modal-card-head">
                                        {!!hasLegacyTitle && (
                                            <p className="modal-card-title">
                                                {title}
                                            </p>
                                        )}
                                        {headerButtons}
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
                        )
                    }
                </div>
            </div>
        </ModalWrapperContext.Provider>
    );
};

export default ModalWrapper;
