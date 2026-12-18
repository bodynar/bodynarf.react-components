import {
    type BaseElementProps,
    ButtonStyle,
    type ClickableElement,
    type DisableableElement,
    type ElementIcon,
    type ElementWithIcon,
    type OutlinedElement,
    type RequireContent,
    type RoundedElement,
    type SizableElement
} from "@bbr/types";

// The enum lives in @bbr/types since v1.16; re-exported to keep the old import path working
export { ButtonStyle };

export type ButtonProps = BaseElementProps &
    ClickableElement &
    ElementWithIcon &
    SizableElement &
    OutlinedElement &
    RoundedElement &
    DisableableElement & {
        /** Style */
        style: ButtonStyle;

        /**
         * Button displaying text.
         * Either `caption` or `icon` must be set
         */
        caption?: string;

        /** Is button uses light version of color  */
        light?: boolean;

        /**
         * Display loading icon.
         * The button takes no input (it is rendered as disabled and reports `aria-busy`) and keeps
         * its look; together with `disabled` it looks disabled
         */
        isLoading?: boolean;

        /**
         * Is non-interactive button: it is rendered as disabled and keeps its look.
         * Together with `disabled` it looks disabled
         */
        static?: boolean;
    };

/** Content that must be set when the button props are written inline in JSX */
export type ButtonContent = { caption: string } | { icon: ElementIcon };

/**
 * Requires {@link ButtonContent} for the props written inline in JSX.
 * Props objects typed as {@link ButtonProps} are checked at runtime
 */
export type ButtonContentRequirement<TProps> = RequireContent<TProps, "caption" | "icon", ButtonContent>;

/** Simple button props type */
export type SimpleButtonProps = Omit<ButtonProps, "className"> & {
    /** Button class name*/
    className: string;
};

export type ButtonWithIconProps = SimpleButtonProps & {
    /** Icon configuration */
    icon: ElementIcon;
};
