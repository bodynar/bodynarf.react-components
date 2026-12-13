import { Children, FC, ReactNode, isValidElement, useId } from "react";

import { getClassName, isNotNullish } from "@bodynarf/utils";

import { mapDataAttributes } from "@bbr/utils";
import { useComponentOutsideClick, useDelayedVisibility, useTimeout } from "@bbr/hooks";

import "./style.scss";

import { TooltipAnimation, TooltipCloseOn, TooltipHintProps, TooltipPosition, TooltipProps, TooltipTargetProps } from "..";
import TooltipContent from "../components/content";
import TooltipHint from "../components/hint";
import TooltipTarget from "../components/target";

/** Tooltip component */
const Tooltip: FC<TooltipProps> = ({
    children,
    position = TooltipPosition.Top,
    animation = TooltipAnimation.Fade,
    closeOn = TooltipCloseOn.MouseLeave,
    openDelay = 0,
    closeDelay = 80,
    lifetime,
    visible: controlledVisible,

    className, title, data,
}) => {
    const isControlled = isNotNullish(controlledVisible);
    const triggerId = `tooltip-${useId().replace(/:/g, "")}`;

    const { visible: internalVisible, show, hide, scheduleHide } = useDelayedVisibility({ openDelay, closeDelay });

    useComponentOutsideClick(
        `#${triggerId}`,
        (isControlled ? controlledVisible! : internalVisible) && closeOn === TooltipCloseOn.OutsideClick,
        hide,
        true,
    );

    useTimeout(hide, (isControlled ? controlledVisible! : internalVisible) && isNotNullish(lifetime) ? lifetime! : null);

    const visible = isControlled ? controlledVisible! : internalVisible;

    const wrapperClassName = getClassName([
        "bbr-tooltip",
        className,
    ]);

    const dataAttributes = mapDataAttributes(data);

    let hintContent: ReactNode = null;
    let targetContent: ReactNode = null;

    Children.forEach(children, child => {
        if (!isValidElement(child)) {
            return;
        }

        if (child.type === TooltipHint) {
            hintContent = (child.props as TooltipHintProps).children;
        } else if (child.type === TooltipTarget) {
            targetContent = (child.props as TooltipTargetProps).children;
        }
    });

    return (
        <div
            {...dataAttributes}

            title={title}
            id={triggerId}
            className={wrapperClassName}
            onMouseEnter={!isControlled ? show : undefined}
            onClick={!isControlled && closeOn === TooltipCloseOn.OutsideClick ? show : undefined}
            onMouseLeave={!isControlled && closeOn === TooltipCloseOn.MouseLeave ? scheduleHide : undefined}
        >
            <TooltipContent
                visible={visible}
                position={position}
                animation={animation}
            >
                {hintContent}
            </TooltipContent>
            {targetContent}
        </div>
    );
};

export default Tooltip;

