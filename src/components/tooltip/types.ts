import type { ReactNode } from "react";

import type { BaseElementProps, SidePosition } from "@bbr/types";

/** Tooltip placement relative to the trigger element */
export enum TooltipPosition {
    Top = "top",
    Bottom = "bottom",
    Left = "left",
    Right = "right"
}

/** Tooltip entrance / exit animation style */
export enum TooltipAnimation {
    /** No animation */
    None = "none",

    /** Simple opacity fade */
    Fade = "fade",

    /** Slide in from the tooltip side */
    Slide = "slide"
}

/** How the tooltip is dismissed */
export enum TooltipCloseOn {
    /** Closes when the cursor or the keyboard focus leaves the trigger */
    MouseLeave = "mouseleave",

    /** Closes when the user clicks anywhere outside the trigger or the keyboard focus leaves it */
    OutsideClick = "outsideClick",

    /** Never opens or closes the tooltip by itself — it is shown by `visible`; without it the tooltip is never shown */
    Manual = "manual"
}

/** Tooltip.Hint slot props */
export type TooltipHintProps = {
    /** The popup text / markup shown inside the tooltip */
    children: ReactNode;
};

/** Tooltip.Target slot props */
export type TooltipTargetProps = {
    /** The target of the tooltip. It is rendered inside the anchor element of the tooltip, the `div.bbr-tooltip` wrapper */
    children: ReactNode;
};

/** Tooltip component props */
export type TooltipProps = BaseElementProps & {
    /**
     * Must contain one Tooltip.Hint and one Tooltip.Target.
     * The hint is also found when it is nested inside other elements; the target is rendered where it stands
     */
    children: ReactNode;

    /**
     * Tooltip placement relative to the target: a `TooltipPosition` value or the same side as a string.
     * When there is no room on that side, the tooltip is placed on the opposite one
     * @default TooltipPosition.Top
     */
    position?: TooltipPosition | SidePosition;

    /**
     * Entrance / exit animation.
     * @default TooltipAnimation.Fade
     */
    animation?: TooltipAnimation;

    /**
     * How the tooltip is closed: when the cursor or the keyboard focus leaves the target (`MouseLeave`)
     * or when the user clicks outside of it and when the keyboard focus leaves it (`OutsideClick`).
     * A click on the target opens the tooltip with `OutsideClick` only; when nothing inside the target
     * can take the focus, the target becomes a stop in the Tab order with the `button` role — the tooltip
     * opens when it takes the focus. `Manual` never opens or closes the tooltip by itself.
     * Works without `visible` only: in the controlled mode nothing changes the tooltip —
     * an outside click and Escape are reported through `onToggle`.
     * @default TooltipCloseOn.MouseLeave
     */
    closeOn?: TooltipCloseOn;

    /**
     * Delay before the tooltip appears after the cursor comes over the target
     * or the keyboard focus comes to it, in milliseconds.
     * @default 0
     */
    openDelay?: number;

    /**
     * Delay before the tooltip closes after the cursor or the keyboard focus leaves the target, in milliseconds.
     * Works only with `closeOn: TooltipCloseOn.MouseLeave` — a click outside and `lifetime` close it at once.
     * @default 80
     */
    closeDelay?: number;

    /**
     * Auto-hide delay after the tooltip becomes visible, in milliseconds.
     * Omitted — the tooltip stays until `closeOn` closes it.
     * Works without `visible` only: in the controlled mode the end of the lifetime is reported through `onToggle`.
     */
    lifetime?: number;

    /**
     * Controlled visibility.
     * When provided, the tooltip is shown only while it is `true`: hover, keyboard focus,
     * an outside click, `lifetime` and Escape do not change it — they are reported through `onToggle`.
     */
    visible?: boolean;

    /**
     * Called whenever the tooltip is shown or hidden by its own triggers: hover, keyboard focus,
     * an outside click, `lifetime` and Escape.
     * In the controlled mode (`visible` is set) the parent decides through `visible`;
     * without `visible` the tooltip is already shown or hidden by the time of the call.
     */
    onToggle?: (visible: boolean) => void;
};
