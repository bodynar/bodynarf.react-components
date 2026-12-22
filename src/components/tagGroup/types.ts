import type { BaseElementProps, DisableableElement, ElementColor, ElementSize, StylableElement } from "@bbr/types";
import type { TagProps } from "@bbr/components/tag";

/** TagGroup component props */
export type TagGroupProps = BaseElementProps &
    DisableableElement &
    StylableElement & {
        /** Controlled list of tag values */
        value: string[];

        /**
         * Text of the label over the field. It also names the field for assistive technology.
         * Works only while the field is rendered: with `addable` (default) and when the group is not disabled
         */
        label?: string;

        /**
         * Identifier of the field; the label is bound to it.
         * A generated one by default
         */
        id?: string;

        /**
         * Name of the group in a form: a hidden input with it carries the tags joined by commas.
         * The text field itself has no name: its text is not a tag until confirmed
         */
        name?: string;

        /**
         * Tag color.
         * @deprecated [Will be removed in v1.18] Since v1.16 — use `style` prop instead.
         * @default ElementColor.Primary
         */
        color?: ElementColor;

        /**
         * Tag size.
         * @default ElementSize.Normal
         */
        size?: Exclude<ElementSize, ElementSize.Small>;

        /**
         * Placeholder text of the input.
         * Works only with `addable` (default), while the group is not disabled and only while the list is empty:
         * once there is a tag, the placeholder is not shown @default "Add tag…"
         */
        placeholder?: string;

        /**
         * Whether the user can add new tags.
         * Works only when the group is not `disabled` @default true
         */
        addable?: boolean;

        /**
         * Whether the user can remove tags: the delete (×) button of every tag, and the Backspace of the empty field.
         * Works only when the group is not `disabled` @default true
         */
        removable?: boolean;

        /**
         * Keys that confirm adding a tag when pressed in the input.
         * Works only with `addable` (default) @default ["Enter", ","]
         */
        confirmKeys?: string[];

        /**
         * Maximum number of tags allowed.
         * Works only with `addable` (default): once reached, the field takes no room and no place in the Tab order,
         * but keeps the focus, so Backspace removes the last tag and the field returns
         */
        maxTags?: number;

        /**
         * Additional configuration passed to each Tag.
         * Its `className` is overwritten by the group; `content`, `size`, `style` and `onRemove`
         * come from the group itself
         */
        tagConfig?: Omit<TagProps, "content" | "onRemove" | "size" | "style">;

        /**
         * Called with the new list of tags after the user adds one (a confirm key or a blur of the field)
         * or removes one. The parent stores the list and passes it back in `value`
         */
        onChange: (tags: string[]) => void;

        /**
         * Called with the tag that was not added: it is already in the list (or comes twice in one pasted text),
         * or there is no room left under `maxTags`
         */
        onReject?: (tag: string) => void;
    };
