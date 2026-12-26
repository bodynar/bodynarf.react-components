import { createContext } from "react";

/** Value the Tooltip shares with its slots */
export type TooltipContextValue = {
    /** Id of the tooltip box, referenced by `aria-describedby` of the target */
    contentId: string;

    /** Is the tooltip shown now */
    visible: boolean;

    /** Element inside the box a wrapped hint renders into; `null` while the box is not rendered */
    boxHost: HTMLElement | null;

    /** Is the slot rendered by the tooltip inside its box: then it renders its children in place */
    isInBox: boolean;
};

export const TooltipContext = createContext<TooltipContextValue | undefined>(undefined);
