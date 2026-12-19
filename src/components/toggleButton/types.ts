import type {
    BaseElementProps,
    ButtonStylableElement,
    DisableableElement,
    ElementIcon,
    ElementWithIcon,
    OutlinedElement,
    RequireContent,
    RoundedElement,
    SizableElement
} from "@bbr/types";

/** ToggleButton component props */
export type ToggleButtonProps = BaseElementProps &
    ElementWithIcon &
    SizableElement &
    ButtonStylableElement &
    OutlinedElement &
    RoundedElement &
    DisableableElement & {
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
         * The button uses the light version of its color: a pale background with the text in the
         * color of the `style`.
         * The active button is then a shade darker instead of solid; with `outlined` the inactive
         * button keeps the pale background instead of the transparent one
         * @default false
         */
        light?: boolean;

        /**
         * Display the loading icon instead of the content.
         * The button takes no input: it is rendered as disabled, reports `aria-busy`, keeps its
         * look and changes neither the active state nor calls `onToggle`. Together with `disabled`
         * it looks disabled
         */
        isLoading?: boolean;

        /**
         * Non-interactive button: it is rendered as disabled and takes no focus, so neither a click
         * nor `Enter` / `Space` changes the active state or calls `onToggle`.
         * Keeps its look: grey (`is-static`), unless the button is outlined. Together with
         * `disabled` it looks disabled
         */
        static?: boolean;

        /**
         * Role of the button in the Tab order and for assistive technology. `radio` is set by a group
         * with one selected button (ToggleButtonGroup in `single` mode)
         *
         * With `role="radio"` the state is reported with `aria-checked`, otherwise with `aria-pressed`
         */
        role?: "radio";

        /**
         * Called when the button active state changes.
         * Receives the next active state
         */
        onToggle?: (active: boolean) => void;
    };

/** Content that must be set when the button props are written inline in JSX */
export type ToggleButtonContent = { caption: string } | { icon: ElementIcon };

/**
 * Requires {@link ToggleButtonContent} for the props written inline in JSX.
 * Props objects typed as {@link ToggleButtonProps} are checked at runtime
 */
export type ToggleButtonContentRequirement<TProps> = RequireContent<TProps, "caption" | "icon", ToggleButtonContent>;
