import type { BaseElementProps, ClickableElement, SizableElement } from "@bbr/types";

/** Avatar shape variant */
export enum AvatarShape {
    /** Circle */
    Circle = "circle",

    /** Square with no border radius */
    Square = "square",

    /** Square with small rounded corners (4px) */
    RoundedSquare = "rounded-square"
}

/** Avatar status variant */
export enum AvatarStatus {
    /** User is online */
    Online = "online",

    /** User is offline */
    Offline = "offline",

    /** User is away */
    Away = "away"
}

/**
 * Avatar component props.
 * An avatar with `onClick` is rendered as a `<button>`, without it — as a `<div>`
 */
export type AvatarProps = BaseElementProps &
    ClickableElement &
    SizableElement & {
        /**
         * Image source URL. After a failed load the fallback is shown until `src` changes:
         * a new address is loaded again
         */
        src?: string;

        /** Alt text for the image */
        alt?: string;

        /**
         * Initials to display when no image is provided or image fails to load.
         * @example "JD"
         */
        initials?: string;

        /**
         * Bootstrap icon name (without `bi-`) to display as fallback
         * when neither image nor initials are available.
         * @example "person-fill"
         */
        icon?: string;

        /**
         * Avatar shape.
         * @default AvatarShape.Circle
         */
        shape?: AvatarShape;

        /** Status indicator */
        status?: AvatarStatus;

        /**
         * Background color for initials / icon mode.
         * Accepts any valid CSS color value. The text on it is white, so the value must be
         * mid or dark enough to read; without the prop the text is dark on the light grey.
         * Works only while the image is not shown: with `src` that loads, or until it fails
         * @example "#4a90e2"
         */
        color?: string;

        /**
         * Color of the initials / the icon on the background of `color`.
         * Accepts any valid CSS color value. White by default.
         * Works only with `color`: without it the text stays dark on the light grey
         * @example "#0a0a0a"
         */
        textColor?: string;

        /**
         * Accessible name of a clickable avatar.
         * Works only with `onClick`: without it the name is taken from `alt`, then from `initials`,
         * then from `title`. Set it when the avatar shows only an icon or when `alt` / `initials`
         * do not say what the click does
         */
        ariaLabel?: string;
    };
