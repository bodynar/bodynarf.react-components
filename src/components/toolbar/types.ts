import { ReactNode } from "react";

import { BaseElementProps, SizableElement } from "@bbr/types";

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
         * The gap separates the items: the margins Bulma keeps under them (`.buttons`, `.field`) are reset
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
    };

/** Toolbar.Divider sub-component props */
export type ToolbarDividerProps = BaseElementProps;
