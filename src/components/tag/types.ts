import { BaseElementProps, ClickableElement, ElementIcon, ElementSize, OutlinedElement, RoundedElement, StylableElement } from "@bbr/types";

/** Content of a text tag: the text and optional icons beside it */
export type TagTextProps = {
    /** Tag text */
    content: string;

    /** Icon rendered before the tag text */
    iconLeft?: ElementIcon;

    /** Icon rendered after the tag text */
    iconRight?: ElementIcon;
};

/** Content of an icon only tag: a square with the single icon and no text */
export type TagIconProps = {
    /**
     * The only content of the tag.
     * Name such a tag for screen readers with `title`
     */
    icon: ElementIcon;

    /** Always `undefined`: a tag with an `icon` has no text */
    content?: never;

    /** Always `undefined`: a tag with an `icon` has no other icons */
    iconLeft?: never;

    /** Always `undefined`: a tag with an `icon` has no other icons */
    iconRight?: never;
};

/** Tag item prop types */
export type TagProps =
    & BaseElementProps
    & ClickableElement
    & StylableElement
    & OutlinedElement
    & RoundedElement
    & {
        /**
         * Element size.
         * `Small` isn"t allowed
        */
        size?: Exclude<ElementSize, ElementSize.Small>;

        /**
         * Is element has light color.
         * Soft-deprecated in favor of `light`
        */
        lightColor?: boolean;

        /** Is element has light color. Synonym of `lightColor` */
        light?: boolean;

        /** Manual color scheme */
        customColor?: {
            /** Text color */
            color: string;

            /** Background color */
            backgroundColor: string;
        };

        /**
         * Called when the remove (×) button is clicked.
         * When provided, a delete button is rendered alongside the tag.
         */
        onRemove?: () => void;
    }
    & (TagTextProps | TagIconProps);
