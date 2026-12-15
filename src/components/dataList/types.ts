import { ReactNode } from "react";

import { BaseElementProps, SizableElement } from "@bbr/types";

/** Placement of the label relative to the value: to the left of it or above it */
export type DataListOrientation =
    | "horizontal"
    | "vertical";

/** List of «label — value» pairs */
export type DataListProps =
    & BaseElementProps
    & SizableElement
    & {
        /** Items — `DataList.Item` elements */
        children: ReactNode;

        /**
         * Placement of the label relative to the value.
         * @default "horizontal"
         */
        orientation?: DataListOrientation;

        /**
         * Draw a divider line between the items.
         * @default false
         */
        withDivider?: boolean;

        /**
         * Put the value first: to the left of the label in the horizontal orientation, above it in the vertical one.
         * @default false
         */
        reverse?: boolean;

        /**
         * Gap between the items; with `withDivider` — from an item to the divider line.
         * Numeric values are treated as pixels, string values are used as is
         * @default "1em"
         */
        gap?: string | number;

        /**
         * Minimal width of the label.
         * Aligns the values of the items in one column only in the horizontal orientation without `reverse`;
         * in the vertical orientation or with `reverse` it has no visible effect.
         * Numeric values are treated as pixels, string values are used as is
         * @default "6rem"
         */
        labelWidth?: string | number;
    };

/** DataList.Item sub-component props */
export type DataListItemProps = BaseElementProps & {
    /** `DataList.Label` followed by `DataList.Value` */
    children: ReactNode;
};

/** DataList.Label sub-component props */
export type DataListLabelProps = BaseElementProps & {
    /** Label content */
    children: ReactNode;
};

/** DataList.Value sub-component props */
export type DataListValueProps = BaseElementProps & {
    /** Value content */
    children: ReactNode;
};
