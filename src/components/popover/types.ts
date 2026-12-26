import type { KeyboardEvent, ReactNode } from "react";

import type { BaseElementProps, SidePosition } from "@bbr/types";

import type { PopoverTriggerAttributes } from "./component/context";

/**
 * Popover placement relative to the trigger element: the same sides as `SidePosition`.
 * The `position` prop takes the enum values and the sides as strings alike
 */
export enum PopoverPosition {
    Top = "top",
    Bottom = "bottom",
    Left = "left",
    Right = "right"
}

/** What opens the popover */
export enum PopoverTriggerType {
    /** A click on the trigger toggles the popover */
    Click = "click",

    /** The cursor over the trigger or the panel keeps the popover open */
    Hover = "hover"
}

/** Roles of the panel the trigger opens, as `aria-haspopup` tells assistive technologies */
export type PopoverPopupRole =
    /** A menu of actions, like `DropdownMenu` shows */
    | "menu"
    /** A list of options to choose from */
    | "listbox"
    /** A hierarchical list */
    | "tree"
    /** A table of cells */
    | "grid"
    /** A dialog with arbitrary content */
    | "dialog";

/**
 * Child of the trigger that spreads the trigger attributes (`aria-expanded`, `aria-controls`, `aria-haspopup`)
 * on its own control: for an input wrapped into layout elements, which the trigger cannot reach by itself
 */
export type PopoverTriggerRender = (triggerAttributes: PopoverTriggerAttributes) => ReactNode;

/** Popover.Trigger slot props */
export type PopoverTriggerProps = {
    /**
     * Role of the panel the trigger opens, for assistive technologies.
     * The attribute lands on the trigger element itself when it is a focusable HTML element
     * (a `button`, an `a` with `href` and so on) and on the trigger wrapper otherwise
     */
    popupRole?: PopoverPopupRole;

    /**
     * The element that toggles the popover.
     * A focusable HTML element (`button`, `a` with `href` and so on) gets the trigger attributes on itself;
     * a function gets them as its argument
     */
    children: ReactNode | PopoverTriggerRender;

    /**
     * Keydown handler of the trigger: receives the keys pressed while the focus is on the trigger
     * or on an element inside it. An arrow key handled here must be cancelled with `preventDefault()`,
     * otherwise the page scrolls.
     * When the trigger wrapper is the control by itself (nothing inside it takes the focus), Enter and Space
     * toggle the popover; a key cancelled here does not act
     */
    onKeyDown?: (event: KeyboardEvent<HTMLDivElement>) => void;
};

/** Popover.Content slot props */
export type PopoverContentProps = BaseElementProps & {
    /** The arbitrary content rendered inside the popover bubble */
    children: ReactNode;
};

/** Popover component props */
export type PopoverProps = BaseElementProps & {
    /**
     * Must contain one Popover.Trigger and one Popover.Content.
     * The content is also found when it is nested inside other elements; the trigger is rendered where it stands
     */
    children: ReactNode;

    /**
     * Placement of the popover relative to its trigger: a `PopoverPosition` value or the same side as a string.
     * When there is no room on that side, the panel is placed on the opposite one
     * @default PopoverPosition.Bottom
     */
    position?: PopoverPosition | SidePosition;

    /**
     * What opens the popover: a click on the trigger or the cursor over it.
     * With `hover` a click on the trigger does nothing; the popover opens when the cursor or
     * the keyboard focus comes to the trigger and closes when both of them leave the trigger and the panel.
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
     * The delay is never shorter than `100ms`: the cursor must be able to cross the gap between the trigger and the panel.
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
     * Called when the popover is toggled (click on trigger, hover or focus with the `hover` trigger,
     * outside click, Escape, Tab leaving the panel). Required when using controlled mode.
     */
    onToggle?: (visible: boolean) => void;
};
