import type { ActionFn } from "@bodynarf/utils";

import type {
    BaseElementProps,
    DisableableElement,
    ElementIcon,
    ElementWithIcon,
    OutlinedElement,
    RoundedElement,
    SizableElement
} from "@bbr/types";

import type { ButtonStyle } from "@bbr/components/button";

/** Action item for SplitButton dropdown */
export interface SplitButtonAction {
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

/** SplitButton component props type */
export type SplitButtonProps = BaseElementProps &
    ElementWithIcon &
    SizableElement &
    OutlinedElement &
    RoundedElement &
    DisableableElement & {
        /** Button displaying text */
        caption: string;

        /** Dropdown items - alternative actions. Must contain at least 1 item */
        actions: [SplitButtonAction, ...SplitButtonAction[]];

        /**
         * Style
         * @default ButtonStyle.Primary
         */
        style?: ButtonStyle;

        /**
         * Accessible name of the toggle button that opens the list of alternative actions.
         * Falls back to `title`. The `caption` names the main button, so it cannot name the toggle:
         * set `toggleLabel` or `title`, without both the toggle has no accessible name (a warning in development)
         */
        toggleLabel?: string;

        /** Is button uses light version of color */
        light?: boolean;

        /** Display loading icon */
        isLoading?: boolean;

        /** Hide dropdown on outside click. Default is true */
        hideOnOuterClick?: boolean;

        /** Primary button click handler */
        onClick: ActionFn;
    };
