import type { ActionFn } from "@bodynarf/utils";

import type { BaseElementProps, DisableableElement, ElementIcon, OutlinedElement, RoundedElement, SizableElement } from "@bbr/types";

import type { ButtonStyle } from "@bbr/components/button";

/** Action item for MenuButton dropdown */
export interface MenuButtonAction {
    /** Unique action identifier */
    id: string;

    /** Displaying text */
    caption: string;

    /** Icon configuration */
    icon?: ElementIcon;

    /** Element title */
    title?: string;

    /** Is action disabled */
    disabled?: boolean;

    /** Click handler for this action */
    onClick: ActionFn;
}

/** Divider item for MenuButton dropdown */
export interface MenuButtonDivider {
    /** Unique identifier */
    id: string;

    /** Discriminant to distinguish from action items */
    type: "divider";
}

/** A single entry in MenuButton dropdown — either an action or a divider */
export type MenuButtonEntry = MenuButtonAction | MenuButtonDivider;

/** MenuButton component props type */
export type MenuButtonProps = BaseElementProps &
    SizableElement &
    OutlinedElement &
    RoundedElement &
    DisableableElement & {
        /** Actions displayed in dropdown. Must contain at least 1 item */
        actions: [MenuButtonEntry, ...MenuButtonEntry[]];

        /**
         * Style
         * @default ButtonStyle.Primary
         */
        style?: ButtonStyle;

        /**
         * Icon to display inside the toggle button.
         * Defaults to `three-dots-vertical`. An empty icon makes the component render nothing
         * and warns in development
         */
        icon?: string;

        /**
         * Accessible name of the toggle button, which shows the icon only.
         * Falls back to `title`. Set it when there is no `title` or when `title` describes
         * the whole menu rather than the button that opens it; without both the button
         * has no accessible name (a warning in development)
         */
        toggleLabel?: string;

        /** Is button uses light version of color */
        light?: boolean;

        /** Hide dropdown on outside click. Default is true */
        hideOnOuterClick?: boolean;
    };
