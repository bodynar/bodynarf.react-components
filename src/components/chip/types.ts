import type { BaseElementProps, ClickableElement, ElementSize, RoundedElement, StylableElement } from "@bbr/types";

/**
 * Chip item prop types.
 * A chip with `onClick` gets a keyboard-accessible button role. When `onRemove` is also present,
 * the label and the remove button are separate controls.
 */
export type ChipProps = BaseElementProps &
    ClickableElement &
    StylableElement &
    RoundedElement & {
        /** Chip content */
        content: string;

        /**
         * Element size.
         * `Small` isn't allowed
         */
        size?: Exclude<ElementSize, ElementSize.Small>;

        /**
         * Is element has light color.
         * @deprecated [Will be removed in v3.0] Since v2.0 — use `light` prop instead.
         */
        lightColor?: boolean;

        /** Is element has light color */
        light?: boolean;

        /**
         * Manual color scheme: the text and the background colors.
         * When set, `style`, `light` and `lightColor` have no effect
         */
        customColor?: {
            /** Text color */
            color: string;

            /** Background color */
            backgroundColor: string;
        };

        /**
         * `aria-label` of the remove (×) button.
         * Works only with `onRemove`
         * @default "Remove"
         */
        removeLabel?: string;

        /**
         * Called without arguments when the remove (×) button is clicked.
         * When provided, a delete icon is rendered inside the chip.
         */
        onRemove?: () => void;
    };
