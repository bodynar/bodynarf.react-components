import { BaseElementProps, ClickableElement, SizableElement } from "@bbr/types";

/** Icon component props */
export type IconProps =
    & BaseElementProps
    & ClickableElement
    & SizableElement
    & {
        /**
         * Icon name: the part of its Bootstrap Icons class name after `bi-`.
         * For the class names check the Bootstrap Icons website
         * @example "arrow-repeat"
         */
        name: string;

        /**
         * Hides the icon from assistive technology: a decorative icon must be silent.
         * Set `false` for an icon that carries a meaning on its own and name it with `ariaLabel`.
         * Not applied to an icon with `onClick`: a control is never hidden
         * @default true, `false` when `ariaLabel` is set
         */
        ariaHidden?: boolean;

        /**
         * Accessible name of the icon: it is announced as an image with this name and is not hidden
         * unless `ariaHidden` is `true`.
         * An icon with `onClick` is named by `ariaLabel`, or by `title` when it is not set
         */
        ariaLabel?: string;
    };
