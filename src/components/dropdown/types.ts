import { Optional } from "@bodynarf/utils";

import { BaseElementProps, DisableableElement, HintConfiguration, ValidationState, LabelConfiguration, ElementIcon, StylableElement } from "@bbr/types";

/** Dropdown item */
export interface SelectableItem {
    /** Unique item identifier */
    id: string;

    /** Item value */
    value: string;

    /** Displaying text */
    displayValue: string;

    /** Element title */
    title?: string;

    /** Element icon configuration */
    icon?: ElementIcon;
}

/** Dropdown component props type */
export interface DropdownProps extends BaseElementProps, StylableElement, DisableableElement {
    /** Items which can be selected */
    items: Array<SelectableItem>;

    /**
     * Selected value.
     * Must be stored outside
    */
    value: Optional<SelectableItem>;

    /** Input element placeholder */
    placeholder?: string;

    /** Hide component list when its opened and user click outside */
    hideOnOuterClick?: boolean;

    /** Can user deselect */
    deselectable?: boolean;

    /** Custom component list max-height property */
    listMaxHeight?: string;

    /**
     * Should component be compact
     * Will have width by maximum current selection item width
     */
    compact?: boolean;

    /** Label configuration */
    label?: LabelConfiguration;

    /** Current validation state */
    validationState?: ValidationState;

    /**
     * Field hint configuration.
     * Provides additional information to user to help fill the field
     *
     * (!) Hint will be overridden by the validation state, if specified
     */
    hint?: HintConfiguration;

    /** Caption for component list when there's no data to display */
    noDataText?: string;

    /** Is search through items enabled */
    searchable?: boolean;

    /**
     * Text which would be displayed when search query applied and no items found
     */
    noDataByQuery?: string;

    /**
     * Action to update selected value, which stored outside.
     *
     * Called with the picked item and with `undefined` when the selection is cleared:
     * by the deselect icon of a `deselectable` component or by an emptied search field of a `searchable` one.
     * Typing in the search field keeps the current selection
    */
    onSelect: (item?: SelectableItem) => void;
}
