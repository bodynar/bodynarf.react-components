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
     * In controlled mode a click or keyboard action requests a change. Reflecting the requested
     * id in the next render does not send a second event. A rejected request may be repeated.
     * Also reports independent changes of the active id, including the first item arriving after
     * mount and the fallback after removal. Mount and unchanged active ids are silent.
     */
    onActiveItemChange?: (item: TabItem) => void;
}
