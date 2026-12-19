import type { BaseElementProps, ElementIcon, ElementPosition, SizableElement } from "@bbr/types";

/** Tabs component style */
export enum TabsStyle {
    /**
     * Default style.
     * Single border at the bottom
     */
    default = "",

    /**
     * Classic style with borders.
     * Borders all except bottom
     */
    boxed = "is-boxed",

    /**
     * Styled as buttons
     */
    radioButton = "is-toggle",

    /**
     * Styled as rounded buttons
     */
    radioButtonRounded = "is-toggle is-toggle-rounded"
}

/** Tab item */
export interface TabItem {
    /** Unique identifier across all tab items */
    id: string;

    /** Displayable caption */
    caption: string;

    /** Icon configuration */
    icon?: ElementIcon;
}

/** Tabs component props type */
export interface TabsProps extends BaseElementProps, SizableElement {
    /**
     * Tabs.
     * An empty array renders an empty container; the first item that arrives later becomes active
     */
    items: Array<TabItem>;

    /**
     * Active tab by its `id`, kept by the parent. When set, the component is controlled: the active tab follows
     * the prop, and a click or the keys report the new tab through {@link TabsProps.onActiveItemChange} and
     * change nothing until the prop changes.
     * An `id` that is not among `items` shows the first tab as active
     */
    activeId?: string;

    /**
     * Active item by default.
     * Read once, on the mount. Works only without `activeId`.
     * If not set - first item will be active
     */
    defaultActive?: TabItem;

    /** Component position */
    position?: ElementPosition;

    /** Component style */
    style?: TabsStyle;

    /** Is component tabs should take all width of parent */
    fullWidth?: boolean;

    /**
     * Called with the tab that became active: when another tab is clicked or reached with ← / →,
     * Home or End, when `activeId` changes, when the first item arrives after the mount and when the active
     * tab is removed from `items` (the first one becomes active).
     * Not called on the mount, and not called again for `items` re-created with the same active tab
     */
    onActiveItemChange?: (item: TabItem) => void;
}
