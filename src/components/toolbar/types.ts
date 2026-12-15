import { ReactNode } from "react";

import { BaseElementProps, LayoutElement, SizableElement } from "@bbr/types";

/** Direction of the toolbar main axis */
export type ToolbarOrientation =
    | "horizontal"
    | "vertical";

/** Look of the toolbar */
export type ToolbarVariant =
    /** Bare container without a background and padding */
    | "default"
    /** White surface with rounded corners */
    | "boxed";

/** Toolbar component props */
export type ToolbarProps =
    & BaseElementProps
    & SizableElement
    & {
        /**
         * Toolbar content: controls, `Toolbar.Divider` and any other elements.
         * The gap separates the items: the margins Bulma keeps under them (`.buttons`, `.field`) are reset.
         * Every control that can take the focus joins the keyboard navigation of the toolbar
         */
        children: ReactNode;

        /**
         * Direction of the main axis: the items are laid out in a row or in a column
         * @default "horizontal"
         */
        orientation?: ToolbarOrientation;

        /**
         * Look of the toolbar
         * @default "default"
         */
        variant?: ToolbarVariant;

        /**
         * Draw a border around the toolbar.
         * A bordered or boxed toolbar is padded from its frame
         * @default false
         */
        withBorder?: boolean;

        /**
         * Accessible name of the toolbar: it tells assistive technology what its controls are for,
         * like "Text formatting". Without it the HTML `title` attribute names the toolbar
         */
        ariaLabel?: string;

        /**
         * Alignment of the items on the cross axis (`align-items`): across the row of a horizontal
         * toolbar it is the height of the items, across the column of a vertical one — their width.
         * Visible when the items differ in size on that axis: `center` puts a smaller item in the
         * middle of the row, `flex-end` — against its bottom edge. `stretch` makes an item as
         * large as the toolbar on that axis, unless the item has its own size
         * @default "center" in a horizontal toolbar, "flex-start" in a vertical one
         */
        align?: LayoutElement["align"];

        /**
         * Gap between the items (`gap`).
         * A string is any CSS value used as is, a number is the gap in rem (`1` is `1rem`).
         * Overrides the gap of the toolbar `size`
         * @default the gap of the toolbar `size`: 0.375rem in `small`, 0.5rem in `normal`, 0.75rem in `medium`, 1rem in `large`
         */
        gap?: LayoutElement["gap"];

        /**
         * Distribution of the items on the main axis (`justify-content`): along the row of a
         * horizontal toolbar, down the column of a vertical one.
         * Takes effect when the toolbar is larger than its items on that axis: `center` and
         * `space-between` need a toolbar wider than its items (the width comes from outside: the
         * parent, a `className` or a `style`). A vertical toolbar is as wide as its widest item
         * and as tall as its items, so there `justify` shows only in a column taller than they are
         * @default "flex-start"
         */
        justify?: LayoutElement["justify"];
    };

/** Toolbar.Divider sub-component props */
export type ToolbarDividerProps = BaseElementProps;
