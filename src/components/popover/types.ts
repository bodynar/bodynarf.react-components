import { ReactNode } from "react";

import { BaseElementProps } from "@bbr/types";

/** Popover placement relative to the trigger element */
export enum PopoverPosition {
    Top = "top",
    Bottom = "bottom",
    Left = "left",
    Right = "right",
}

/** What opens the popover */
export enum PopoverTriggerType {
    /** A click on the trigger toggles the popover */
    Click = "click",

    /** The cursor over the trigger or the panel keeps the popover open */
    Hover = "hover",
}

/** Popover.Trigger slot props */
export type PopoverTriggerProps = {
    /** The element that toggles the popover */
    children: ReactNode;
};

/** Popover.Content slot props */
export type PopoverContentProps = BaseElementProps & {
    /** The arbitrary content rendered inside the popover bubble */
    children: ReactNode;
};

/** Popover component props */
export type PopoverProps = BaseElementProps & {
    /** Must contain exactly one Popover.Trigger and one Popover.Content */
    children: ReactNode;

    /**
     * Placement of the popover relative to its trigger.
     * @default PopoverPosition.Bottom
     */
    position?: PopoverPosition;

    /**
     * What opens the popover: a click on the trigger or the cursor over it.
     * With `hover` a click on the trigger does nothing and the popover closes
     * when the cursor leaves both the trigger and the panel.
     * @default PopoverTriggerType.Click
     */
    trigger?: PopoverTriggerType;

    /**
     * Width of the panel. A number is the width in pixels, a string is a CSS value used as is.
     * Without it the panel is as wide as its content, but not narrower than `160px`.
     */
    width?: number | string;

    /**
     * Delay before the popover opens, in milliseconds.
     * Works only with `trigger: PopoverTriggerType.Hover` — a click opens it at once.
     * @default 0
     */
    openDelay?: number;

    /**
     * Delay before the popover closes after the cursor leaves it, in milliseconds.
     * Works only with `trigger: PopoverTriggerType.Hover` — a click outside closes it at once.
     * @default 0
     */
    closeDelay?: number;

    /** Hide the popover on a click outside of it. Default is true */
    hideOnOuterClick?: boolean;

    /**
     * Controlled visibility.
     * When provided, the component acts as a controlled component.
     */
    visible?: boolean;

    /**
     * Called when the popover is toggled (click on trigger, hover with the `hover` trigger, outside click).
     * Required when using controlled mode.
     */
    onToggle?: (visible: boolean) => void;
};
