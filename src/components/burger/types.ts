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
    };
