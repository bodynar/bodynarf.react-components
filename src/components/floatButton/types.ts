import type {
    BaseElementProps,
    ButtonStylableElement,
    ClickableElement,
    DisableableElement,
    FloatPosition,
    SizableElement
} from "@bbr/types";

/** Shape of the corners of the floating button */
export enum FloatButtonShape {
    /** Round: a circle for a button with an icon only, a pill for a button with a caption */
    Circle = "circle",

    /** Corners of the radius of the controls (`--bbr-radius`) */
    Rounded = "rounded",

    /** Right angles */
    Square = "square"
}

/** Floating action button props. */
export type FloatButtonProps = BaseElementProps &
    ClickableElement &
    DisableableElement &
    SizableElement &
    ButtonStylableElement & {
        /**
         * Bootstrap icon name (without the `bi-` prefix).
         * Either `icon` or `caption` must be set: with both of them the icon goes before the caption
         */
        icon?: string;

        /**
         * Caption of the button: after the icon, or alone in a button without an icon. It names the button.
         * Either `icon` or `caption` must be set.
         * The text grows with the `size` of the button
         */
        caption?: string;

        /** Screen corner to pin the button to. Defaults to `bottom-right`. */
        position?: FloatPosition;

        /**
         * Shape of the corners: round — a circle for a button with an icon only, a pill for a button with a caption —
         * with the radius of the controls, or right angles
         * @default FloatButtonShape.Circle
         */
        shape?: FloatButtonShape;

        /**
         * The same as `title`. Kept for backward compatibility: stop using it, pass `title` instead
         */
        tooltip?: string;

        /**
         * Accessible name of the button.
         * When omitted the name is the caption, or `title` for a button without a caption
         */
        ariaLabel?: string;
    };
