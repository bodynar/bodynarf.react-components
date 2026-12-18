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

    if (isNullish(context)) {
        return children as ReactElement;
    }

    const attributes: TargetAttributes = {
        "aria-describedby": context.visible ? context.contentId : undefined
    };

    // A host element carries the attribute itself; a component gets it on the wrapper of the tooltip
    const hostChild = isValidElement(children) && typeof children.type === "string" ? children : undefined;

    return hostChild ? cloneElement(hostChild as ReactElement<TargetAttributes>, attributes) : (children as ReactElement);
};

export default TooltipTarget;
