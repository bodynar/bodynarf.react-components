import type {
    BaseElementProps,
    ButtonStylableElement,
    ClickableElement,
    DisableableElement,
    FloatPosition,
    SizableElement
} from "@bbr/types";

/** Floating action button props. */
export type FloatButtonProps = BaseElementProps &
    ClickableElement &
    DisableableElement &
    SizableElement &
    ButtonStylableElement & {
        /** Bootstrap icon name (without the `bi-` prefix). */
        icon: string;

        /** Optional caption shown next to the icon. It names the button. */
        caption?: string;

        /** Screen corner to pin the button to. Defaults to `bottom-right`. */
        position?: FloatPosition;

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
