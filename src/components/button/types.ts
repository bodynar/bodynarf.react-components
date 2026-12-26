import type { Ref } from "react";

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
        /**
         * Style.
         * @default ButtonStyle.Primary
         */
        style?: ButtonStyle;

        /**
         * Accessible name of the button. Set it when the button has no text (an icon only) or the text
         * does not say what the button does; a named button is announced by that name, not by its text
         */
        ariaLabel?: string;

        /**
         * Ref of the `<button>` element
         */
        ref?: Ref<HTMLButtonElement>;

        /**
         * Type of the `<button>` element. `submit` and `reset` work inside a `<form>`
         * @default "button"
         */
        type?: "button" | "submit" | "reset";

        /**
         * Name of the button. With `type="submit"` it is sent with the form together with `value`
         */
        name?: string;

        /**
         * Value of the button. Sent with the form by `type="submit"` when `name` is set
         */
        value?: string | number | readonly string[];

        /**
         * `id` of the form the button belongs to. Without it the button submits the form it is rendered in
         */
        form?: string;

        /**
         * The button takes the focus when it is mounted
         * @default false
         */
        autoFocus?: boolean;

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
