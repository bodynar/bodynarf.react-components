import type {
    BaseElementProps,
    ClickableElement,
    ElementIcon,
    ElementSize,
    OutlinedElement,
    RoundedElement,
    StylableElement
} from "@bbr/types";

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

/**
 * Tag item prop types.
 * A tag with `onClick` is rendered as a `<button>`, without it — as a `<span>`
 */
export type TagProps = BaseElementProps &
    ClickableElement &
    StylableElement &
    OutlinedElement &
    RoundedElement & {
        /**
         * Element size.
         * `Small` isn"t allowed
         */
        size?: Exclude<ElementSize, ElementSize.Small>;

        /**
         * Is element has light color.
         * @deprecated [Will be removed in v1.18] Since v1.17 — use `light` prop instead.
         */
        lightColor?: boolean;

        /** Is element has light color. Synonym of `lightColor` */
        light?: boolean;

        /**
         * Manual color scheme: the text and the background colors.
         * When set, `style`, `light`, `lightColor` and `outlined` have no effect
         */
        customColor?: {
            /** Text color */
            color: string;

            /** Background color */
            backgroundColor: string;
        };

        /**
         * `aria-label` of the delete (×) button.
         * Works only with `onRemove`
         * @default "Remove"
         */
        removeLabel?: string;

        /**
         * Called without arguments when the delete (×) button is clicked.
         * When provided, the tag and the delete button are rendered in one inline group — `span.bbr-tag__group`
         */
        onRemove?: () => void;
    } & (TagTextProps | TagIconProps);
