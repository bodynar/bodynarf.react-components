import type { BaseElementProps, SizableElement } from "@bbr/types";
import type { AvatarProps, AvatarShape } from "@bbr/components/avatar";

/** One avatar of the group: an avatar and its caption in the list of the collapsed ones */
export type AvatarGroupItem = AvatarProps & {
    /**
     * Caption of the avatar in the list of the collapsed ones — the popover of the `+N` indicator.
     * By default the caption is `alt`, then `initials`, then an empty line.
     * Works only for the avatars beyond `maxVisible`
     */
    label?: string;
};

/**
 * AvatarGroup component props.
 * Every avatar is rendered with the same group-level `size`
 * (item `size` values are ignored to keep the overlapping row uniform)
 */
export type AvatarGroupProps = BaseElementProps &
    SizableElement & {
        /** Avatars to display in the group */
        items: AvatarGroupItem[];

        /**
         * Maximum number of avatars shown before the rest
         * collapse into a `+N` overflow indicator.
         * @default 5
         */
        maxVisible?: number;

        /**
         * Shape applied to every avatar in the group.
         * `shape` of a specific item takes priority.
         * @default AvatarShape.Circle
         */
        shape?: AvatarShape;

        /**
         * Title of the popover with the collapsed avatars.
         * @default "More"
         */
        overflowPopoverTitle?: string;
    };
