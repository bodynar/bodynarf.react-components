import type { BaseNotNullableInputElementProps, LabelConfiguration } from "@bbr/types";

/** Checkbox component props type */
export type CheckBoxProps = Omit<BaseNotNullableInputElementProps<boolean>, "readonly" | "loading" | "placeholder" | "label"> & {
    /**
     * Label configuration.
     *
     * Without `isFormLabel` the label stands right after the box and takes `caption`, `title` and `data`;
     * `horizontal`, `className`, `horizontalContainerClassName` and `horizontalFieldContainerClassName`
     * work with `isFormLabel` only
     */
    label?: LabelConfiguration;

    /** Is full colored checkbox */
    block?: boolean;

    /** Remove the checkbox border */
    withoutBorder?: boolean;

    /**
     * Background of the box. Without `style`: a light grey tint when unchecked, a light tint
     * of the primary color when checked. With `style`: the box is filled with the `style` color
     * and the checkmark inside is of the opposite color
     */
    hasBackgroundColor?: boolean;

    /**
     * The background appears only in the checked box, the unchecked one stays transparent.
     * Works with `hasBackgroundColor` only, with and without `style`
     * @example `{ style: ElementColor.Info, hasBackgroundColor: true, fixBackgroundColor: true }` - the box is outlined until it is checked
     */
    fixBackgroundColor?: boolean;

    /**
     * Display component with label as form element.
     * Label will be placed at left
     */
    isFormLabel?: boolean;

    /**
     * Accessible name of the box when it has no `label`. Without it the name comes from `title`;
     * without both the box has no accessible name
     */
    ariaLabel?: string;

    /**
     * Controlled checked state.
     * @description When provided, component works in controlled mode instead of using `defaultValue`
     */
    checked?: boolean;

    /**
     * Indeterminate state.
     * @description Displays a dash instead of a checkmark. Useful for "select all" partial selection
     */
    indeterminate?: boolean;
};
