/* eslint-disable react/prop-types */
import { CSSProperties, Children, FC, ReactNode, isValidElement, useCallback, useId } from "react";

import { getClassName, isNotNullish } from "@bodynarf/utils";

import { mapDataAttributes } from "@bbr/utils";
import { useComponentOutsideClick, useDelayedVisibility } from "@bbr/hooks";

import "./style.scss";

import { PopoverPosition, PopoverProps, PopoverTriggerType } from "..";
import { PopoverContent, PopoverTrigger } from "../components";

/** Popover — floating panel with arbitrary content, opened by a click on the trigger or by hovering it */
// eslint-disable-next-line custom/functional-component-definition
const Popover: FC<PopoverProps> & {
    Trigger: typeof PopoverTrigger;
    Content: typeof PopoverContent;
} = ({
    children,
    position = PopoverPosition.Bottom,
    trigger = PopoverTriggerType.Click,
    openDelay = 0,
    closeDelay = 0,
    width,

    hideOnOuterClick = true,
    visible: controlledVisible,
    onToggle,

    className, title, data,
}) => {
    const isControlled = isNotNullish(controlledVisible);
    const isHover = trigger === PopoverTriggerType.Hover;
    const wrapperId = `popover-${useId().replace(/:/g, "")}`;

    const { visible: internalVisible, show, hide, scheduleHide } = useDelayedVisibility(
        { openDelay: isHover ? openDelay : 0, closeDelay: isHover ? closeDelay : 0 },
        onToggle,
    );

    const toggle = useCallback(() => {
        if (isControlled) {
            onToggle?.(!controlledVisible!);
        } else if (internalVisible) {
            hide();
        } else {
            show();
        }
    }, [isControlled, controlledVisible, internalVisible, onToggle, hide, show]);

    useComponentOutsideClick(`#${wrapperId}`, isControlled ? controlledVisible! : internalVisible, hide, hideOnOuterClick);

    const visible = isControlled ? controlledVisible! : internalVisible;

    // Scan children for sub-components
    let triggerSlot: ReactNode = null;
    let contentSlot: ReactNode = null;

    Children.forEach(children, child => {
        if (!isValidElement(child)) {
            return;
        }

        if (child.type === PopoverTrigger) {
            triggerSlot = child;
        }

        else if (child.type === PopoverContent) {
            contentSlot = child;
        }
    });

    const dataAttributes = mapDataAttributes(data);

    const wrapperClassName = getClassName([
        "bbr-popover",
        `bbr-popover--${position}`,
        isHover ? "bbr-popover--hover" : "",
        visible ? "is-active" : "",
        className,
    ]);

    const wrapperStyle = {
        "--bbr-popover-width": typeof width === "number" ? `${width}px` : width,
        "--bbr-popover-min-width": width !== undefined ? "0" : undefined,
    } as CSSProperties;

    return (
        <div
            {...dataAttributes}

            title={title}
            id={wrapperId}
            style={wrapperStyle}
            className={wrapperClassName}
            onMouseEnter={isHover ? show : undefined}
            onMouseLeave={isHover ? scheduleHide : undefined}
        >
            <div
                className="bbr-popover__trigger"
                onClick={isHover ? undefined : toggle}
            >
                {triggerSlot}
            </div>
            {visible ? (
                <div className="bbr-popover__panel">
                    <div className="bbr-popover__arrow" />
                    {contentSlot}
                </div>
            ) : null}
        </div>
    );
};

Popover.Trigger = PopoverTrigger;
Popover.Content = PopoverContent;

export default Popover;
