import { BaseElementProps, DisableableElement, SizableElement, StylableElement } from "@bbr/types";

/** Single radio item */
export interface RadioItem {
    /** Unique item identifier */
    id: string;

    /** Item value */
    value: string;

    /** Displaying text (label) */
    displayValue: string;

    /** Is item disabled */
    disabled?: boolean;

    /** Element title (tooltip) */
    title?: string;
}

/** RadioGroup component props type */
export type RadioGroupProps =
    & BaseElementProps
    & SizableElement
    & StylableElement
    & DisableableElement
    & {
        /** Radio items to display */
        items: Array<RadioItem>;

        /**
         * Currently selected item id.
         * When set, the selection is controlled: the component changes only when this prop changes.
         */
        value?: string;

        /**
         * Initially selected item id.
         * Works only when `value` is not set: then the component keeps the selection itself.
         */
        defaultValue?: string;

        /** Name attribute for all radio inputs in the group */
        name?: string;

        /**
         * Display radio buttons in a row (horizontal).
         * @default false (vertical)
         */
        horizontal?: boolean;

        /**
         * Is full colored radio (filled background).
         * @default false
         */
        block?: boolean;

        /**
         * Display radio with circle style.
         * @default true
         */
        circle?: boolean;

        /**
         * Remove the radio border.
         * @default false
         */
        withoutBorder?: boolean;

        /**
         * Radio has background color.
         * Only works if style is set.
         * @default false
         */
        hasBackgroundColor?: boolean;

        /**
         * Handler of selection change
         * @param item Selected item
         */
        onValueChange?: (item: RadioItem) => void;
    };
