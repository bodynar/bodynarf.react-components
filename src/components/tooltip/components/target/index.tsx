import { type AriaAttributes, type FC, type ReactElement, cloneElement, isValidElement, useContext } from "react";

import { isNullish } from "@bodynarf/utils";

import type { TooltipTargetProps } from "../../types";
import { TooltipContext } from "../../component/context";

type TargetAttributes = Pick<AriaAttributes, "aria-describedby">;

/**
 * Tooltip.Target — slot that declares the anchor element.
 * The element gets `aria-describedby` pointing at the tooltip while it is shown
 */
const TooltipTarget: FC<TooltipTargetProps> = ({ children }) => {
    const context = useContext(TooltipContext);

    if (isNullish(context) || !context.visible || !isValidElement<TargetAttributes>(children) || typeof children.type !== "string") {
        return children as ReactElement;
    }

    const description = children.props["aria-describedby"];

    return cloneElement(children, {
        "aria-describedby": description ? `${description} ${context.contentId}` : context.contentId
    });
};

export default TooltipTarget;
