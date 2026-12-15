import { BaseElementProps, ClickableElement, SizableElement } from "@bbr/types";

/** Burger component props */
export type BurgerProps =
    & BaseElementProps
    & ClickableElement
    & SizableElement
    & {
        /**
         * State of the burger: the element it controls (a menu, a panel) is opened.
         * The lines fold into a cross, closed they stay a burger.
         * The state is kept by the parent — change it in `onClick`
         * @default false
         */
        opened?: boolean;

        /**
         * Accessible name of the button: a burger shows no text of its own.
         * Without it the name is taken from `title`, and is `Menu` when there is no title either @default "Menu"
         */
        ariaLabel?: string;
    };
