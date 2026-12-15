import {
    BaseElementProps,
    ButtonStylableElement,
    DisableableElement,
    ElementIcon,
    ElementWithIcon,
    OutlinedElement,
    RequireContent,
    RoundedElement,
    SizableElement,
} from "@bbr/types";

/** ToggleButton component props */
export type ToggleButtonProps =
    & BaseElementProps
    & ElementWithIcon
    & SizableElement
    & ButtonStylableElement
    & OutlinedElement
    & RoundedElement
    & DisableableElement
    & {
        /**
         * Position of the button in the Tab order.
         * `-1` takes it out of the order, the button is still focusable with the mouse
         * @default 0
         */
        tabIndex?: number;

        /**
         * Button displaying text.
         * Either `caption` or `icon` must be set
         */
        caption?: string;

        /**
         * Is button active.
         * When set, the component works in controlled mode.
         * State changes are reported via {@link ToggleButtonProps.onToggle} only —
         * updating `active` itself does not emit anything
        */
        active?: boolean;

        /**
         * Is button active initially.
         * Applied only when {@link ToggleButtonProps.active} is not set
         * @default false
        */
        defaultActive?: boolean;

        /**
         * Called when the button active state changes.
         * Receives the next active state
        */
        onToggle?: (active: boolean) => void;
    };

/** Content that must be set when the button props are written inline in JSX */
export type ToggleButtonContent =
    | { caption: string }
    | { icon: ElementIcon };

/**
 * Requires {@link ToggleButtonContent} for the props written inline in JSX.
 * Props objects typed as {@link ToggleButtonProps} are checked at runtime
 */
export type ToggleButtonContentRequirement<TProps> =
    RequireContent<TProps, "caption" | "icon", ToggleButtonContent>;
