import { type FC, type ReactElement, useContext } from "react";
import { createPortal } from "react-dom";

import { isNullish } from "@bodynarf/utils";

import type { TooltipHintProps } from "../../types";
import { TooltipContext } from "../../component/context";

/**
 * Tooltip.Hint — slot that declares the popup content.
 * Rendered by the parent Tooltip; returns null when used standalone
 */
const TooltipHint: FC<TooltipHintProps> = ({ children }) => {
    const context = useContext(TooltipContext);

    if (isNullish(context)) {
        return null;
    }

    // Rendered by the tooltip inside its box: in place. Wrapped into other elements: through the box host
    if (context.isInBox) {
        return children as ReactElement;
    }

    return isNullish(context.boxHost) ? null : createPortal(children, context.boxHost);
};

export default TooltipHint;
