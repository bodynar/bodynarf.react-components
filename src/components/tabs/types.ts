import { BaseElementProps, ElementIcon, ElementPosition, SizableElement } from "@bbr/types";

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
    radioButtonRounded = "is-toggle is-toggle-rounded",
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
    /** Tabs */
    items: Array<TabItem>;

    /**
     * Active item by default.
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
     * Handler of changing current active item.
     * Called when a tab is clicked or reached with ← / →, Home or End.
     * Not called on the mount, except once in development under `StrictMode`
     */
    onActiveItemChange: (item: TabItem) => void;
}
