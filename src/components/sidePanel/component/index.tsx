import { type FC, type HTMLAttributes, useCallback, useMemo, useState } from "react";

import { getClassName } from "@bodynarf/utils";

import { ElementPosition } from "@bbr/types";
import { getClickableElementProps, getInertAttributes, mapDataAttributes } from "@bbr/utils";
import { useOverlay, useStableId } from "@bbr/hooks";

import "../../../styles/tokens.scss";
import "./style.scss";

import type { SidePanelProps } from "../types";
import { SidePanelContext, type SidePanelContextValue } from "./context";

/** Sliding side panel with Title and Body sub-components */
const SidePanel: FC<SidePanelProps> = ({
    children,
    isOpen,
    onClose,
    position = ElementPosition.Left,
    size,
    customWidth,
    closeOnOverlayClick = true,
    closeLabel = "Close panel",
    ariaLabel,

    className,
    title,
    data
}) => {
    const [hasTitle, setHasTitle] = useState(false);
    const titleId = useStableId();

    const registerTitle = useCallback((isRegistered: boolean) => setHasTitle(isRegistered), []);

    // The key reaches the handler only while the panel is the top layer
    const handleKeyDown = useCallback(
        (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                onClose();
            }
        },
        [onClose]
    );

    const { overlayRef, renderPortal } = useOverlay<HTMLElement>({
        open: isOpen,
        lockScroll: true,
        trapFocus: true,
        onKeyDown: handleKeyDown
    });

    const contextValue = useMemo<SidePanelContextValue>(
        () => ({ titleId, closeLabel, onClose, registerTitle }),
        [closeLabel, onClose, registerTitle, titleId]
    );

    const overlayClassName = getClassName(["bbr-side-panel__overlay", isOpen ? "bbr-side-panel__overlay--open" : undefined]);

    const panelClassName = getClassName([
        "bbr-side-panel",
        `bbr-side-panel--${position}`,
        isOpen ? "bbr-side-panel--open" : undefined,
        className
    ]);

    const dataAttributes = mapDataAttributes(data);

    const panelStyle =
        customWidth !== undefined
            ? { width: customWidth, maxWidth: "none" }
            : size !== undefined
              ? { width: `${size}vw`, maxWidth: "none" }
              : undefined;

    // The overlay closes the open panel, from the keyboard too
    const { role, tabIndex, onKeyDown }: HTMLAttributes<HTMLElement> = isOpen && closeOnOverlayClick ? getClickableElementProps() : {};

    return renderPortal(
        <SidePanelContext.Provider value={contextValue}>
            <div
                {...getInertAttributes(!isOpen)}

                role={role}
                tabIndex={tabIndex}
                onKeyDown={onKeyDown}

                className={overlayClassName}
                onClick={isOpen && closeOnOverlayClick ? onClose : undefined}
                aria-label={isOpen && closeOnOverlayClick ? closeLabel : undefined}
            />
            <aside
                {...dataAttributes}
                {...getInertAttributes(!isOpen)}

                ref={overlayRef}

                tabIndex={-1}
                role="dialog"
                aria-modal="true"

                aria-labelledby={hasTitle ? titleId : undefined}
                aria-label={hasTitle ? undefined : (ariaLabel ?? title)}

                title={title}
                style={panelStyle}
                className={panelClassName}
            >
                {children}
            </aside>
        </SidePanelContext.Provider>
    );
};

export default SidePanel;
