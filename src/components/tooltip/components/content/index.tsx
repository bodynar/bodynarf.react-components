import { FC, HTMLAttributes, ReactNode, Ref } from "react";

import { getClassName } from "@bodynarf/utils";

import { SidePosition } from "@bbr/types";

import { TooltipAnimation } from "../..";

/** TooltipContent sub-component props */
type TooltipContentProps = HTMLAttributes<HTMLDivElement> & {
    /** Tooltip popup content */
    children: ReactNode;

    /** Whether the tooltip is currently visible */
    visible: boolean;

    /** Side of the target the box has really taken */
    position: SidePosition;

    /** Animation style */
    animation: TooltipAnimation;

    /** Whether the viewport limits the height of the box */
    isLimited: boolean;

    /** Ref of the box: the tooltip measures and positions it */
    boxRef?: Ref<HTMLDivElement>;
};

/** Tooltip popup box */
const TooltipContent: FC<TooltipContentProps> = ({
    children,
    boxRef,
    visible,
    position,
    animation,
    isLimited,
    ...attributes
}) => {
    const className = getClassName([
        "bbr-tooltip__content",
        `bbr-tooltip__content--${position}`,
        animation !== TooltipAnimation.None ? `bbr-tooltip__content--${animation}` : undefined,
        visible ? "bbr-tooltip__content--visible" : undefined,
        isLimited ? "bbr-tooltip__content--limited" : undefined,
    ]);

    return (
        <div

            {...attributes}

            ref={boxRef}
            role="tooltip"
            className={className}

        >
            {children}
        </div>
    );
};

export default TooltipContent;
