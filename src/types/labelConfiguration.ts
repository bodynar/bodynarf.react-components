import type { BaseElementProps } from "./base/baseElementProps";

/** Element label configuration */
export type LabelConfiguration = Pick<BaseElementProps, "title" | "data"> & {
    /** Label textual content to describe input requirements */
    caption: string;

    /**
     * Place the label to the left of the field on the same line (the horizontal form layout).
     * Omitted — the label is above the field
     * @default false
     */
    horizontal?: boolean;

    /** Additional class names */
    className?: string;

    /** Class name for label parent container in horizontal mode */
    horizontalContainerClassName?: string;

    /** Class name for input parent container in horizontal mode */
    horizontalFieldContainerClassName?: string;
};
