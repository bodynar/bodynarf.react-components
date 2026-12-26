import type { AriaAttributes, FocusEventHandler, KeyboardEvent, MouseEvent } from "react";

import type { SelectableItem } from "../../types";

/** Props type of `DropdownLabel` */
export type DropdownLabelProps = {
    /** Identifier of the trigger: the label and the hint refer to it */
    id: string;

    /** Identifier of the items listbox, referred to through `aria-controls` of the trigger */
    listboxId: string;

    /** Caption when no items selected */
    caption: string;

    /** Can user deselect */
    deselectable: boolean;

    /** Is search through items enabled */
    searchable: boolean;

    /** Last user search */
    lastSearch: string;

    /** Is items list visible */
    isListVisible: boolean;

    /** Is trigger disabled */
    disabled: boolean;

    /** Hint and validation messages of the field: `aria-describedby` and `aria-invalid` of the trigger */
    fieldAriaAttributes: Pick<AriaAttributes, "aria-describedby" | "aria-invalid">;

    /** Selected item */
    selectedItem?: SelectableItem;

    /** Element classnames */
    className?: string;

    /** Name of the trigger element */
    name?: string;

    /** Marks the field as required */
    required?: boolean;

    /** Focus the trigger after the first render */
    autoFocus?: boolean;

    /** Click handler */
    onClick: (event: MouseEvent<HTMLElement>) => void;

    /** Key down handler of the trigger */
    onKeyDown: (event: KeyboardEvent<HTMLElement>) => void;

    /** Handler of search value change by user */
    onSearchChange: (value: string) => void;

    /** Focus handler of the trigger */
    onFocus?: FocusEventHandler<HTMLElement>;

    /** Blur handler of the trigger */
    onBlur?: FocusEventHandler<HTMLElement>;
};
