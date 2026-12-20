import type { ReactElement, ReactNode } from "react";

import type { BaseElementProps } from "@bbr/types";
import type { CheckBoxProps } from "@bbr/components/primitives/checkbox";

/**
 * Checkbox configuration for the selection column of the table.
 * `name` names the checkboxes in the form, `ariaLabel` names them for assistive technology: the checkboxes have no label
 */
export type TableCheckBoxConfig = Pick<
    CheckBoxProps,
    "size" | "style" | "rounded" | "block" | "withoutBorder" | "hasBackgroundColor" | "fixBackgroundColor" | "name" | "ariaLabel"
>;

/**
 * Table heading.
 * A column that can be sorted must have a `name`: the current sort is stored by it
 */
export type TableHeading = {
    /** Caption to display */
    caption: string;

    /** Class names */
    className?: string;
} & (
    | {
          /**
           * Is column sortable.
           * A sortable column is a `<button>` inside the heading: it is reached by Tab, activated by Enter / Space,
           * and the cell reports the order with `aria-sort`
           */
          sortable: boolean;

          /** Name of model column. Required when the column can be sorted */
          name: string;
      }
    | {
          /** Is column sortable. Only `false` is allowed for a column without `name` */
          sortable: false;

          /** Name of model column */
          name?: string;
      }
);

/** Generic sort column model */
export interface SortColumn {
    /** Column name */
    columnName: string;

    /** Is column sorted ascending */
    ascending: boolean;
}

/** Table props type */
export type TableProps = BaseElementProps & {
    /** Header row */
    headings: Array<TableHeading>;

    /** Table body */
    children: ReactNode;

    /** Add border to all cells */
    hasBorder?: boolean;

    /** Is row hover effect active */
    hoverable?: boolean;

    /** Reduce space between cells */
    narrow?: boolean;

    /** Use all container width */
    fullWidth?: boolean;

    /** Is header sticks to page on scroll */
    hasStickyHeader?: boolean;

    /**
     * Header has no borders and gets an inner shadow outline around every heading cell.
     * Works with and without `hasStickyHeader`; `headerBorderless` adds nothing to it
     */
    headerWithBorder?: boolean;

    /** Header has no borders */
    headerBorderless?: boolean;

    /**
     * Should rows be stripped.
     * @description Even rows will have gray background
     */
    zebra?: boolean;

    /** Current sort column */
    currentSortColumn?: SortColumn;

    /**
     * Enable multiple row selection.
     * @description Adds a checkbox column to the table.
     * Each child row element **must** have a unique `key` prop — it is used as the selection identifier
     */
    selectable?: boolean;

    /**
     * Keys of currently selected rows.
     * @description Values correspond to `key` props of child row elements
     */
    selectedRows?: Array<string>;

    /**
     * Configuration for the "select all" checkbox in the header.
     * Visual settings, the form `name` and the `ariaLabel` for assistive technology
     */
    headerCheckBoxConfig?: TableCheckBoxConfig;

    /**
     * Configuration for the row selection checkboxes.
     * Visual settings, the form `name` and the `ariaLabel` for assistive technology
     */
    rowCheckBoxConfig?: TableCheckBoxConfig;

    /**
     * Sort handler of a column heading.
     * Receives the heading whose sort button was activated: by a click or by Enter / Space on the focused button
     */
    onHeaderClick?: (columnName: TableHeading) => void;

    /**
     * Row selection change handler.
     * Receives the keys of the currently selected rows
     */
    onSelectedRowsChange?: (selectedRows: Array<string>) => void;
};

/**
 * Selection cell injected by Table when `selectable` is enabled.
 * @description Row components should accept this prop and render it as the first `<td>` inside their `<tr>`
 */
export type TableSelectionCellProps = {
    /** Checkbox cell element to render inside the row */
    selectionCell?: ReactElement;

    /** Whether the row is selected */
    selected?: boolean;
};
