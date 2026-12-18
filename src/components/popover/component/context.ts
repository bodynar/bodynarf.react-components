import { type AriaAttributes, createContext, type MouseEvent } from "react";

import type { ElementRef, HoverFocusHandlers } from "@bbr/hooks";

/** Attributes that tell assistive technologies about the panel the trigger opens */
export type PopoverTriggerAttributes = Pick<AriaAttributes, "aria-expanded" | "aria-controls" | "aria-haspopup">;

/** Value the Popover shares with its slots */
export type PopoverContextValue = {
    /** Ref of the trigger wrapper: the panel is placed against it and takes the focus back on close */
    triggerRef: ElementRef<HTMLDivElement>;

    /** Is the popover open now */
    visible: boolean;

    /** Id of the panel, referenced by `aria-controls` of the trigger */
    panelId: string;

    /** Mouse and focus handlers of the trigger with the `hover` trigger; empty with the `click` one */
    hoverHandlers: Partial<HoverFocusHandlers>;

    /** Is the slot rendered by the popover inside its panel: then it renders its children in place */
    isInPanel: boolean;

    /**
     * Element inside the panel a content slot renders into when it is not a direct child
     * of the popover; `null` while the panel is not rendered
     */
    panelHost: HTMLElement | null;

    /** Click handler of the trigger wrapper; `undefined` with the `hover` trigger */
    onTriggerClick?: (event: MouseEvent<HTMLDivElement>) => void;
};

export const PopoverContext = createContext<PopoverContextValue | undefined>(undefined);
