import type { Optional } from "@bodynarf/utils";

import type {
    BaseElementProps,
    BaseInputElementProps,
    BlurableElement,
    DisableableElement,
    HintConfiguration,
    ValidationState,
    LabelConfiguration,
    ElementIcon,
    StylableElement
} from "@bbr/types";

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
export interface DropdownProps
    extends
        BaseElementProps,
        StylableElement,
        DisableableElement,
        Omit<Pick<BaseInputElementProps<SelectableItem>, "id" | "name" | "required" | "autoFocus" | "onFocus">, "required">,
        Pick<BlurableElement, "onBlur"> {
    /** Items which can be selected */
    items: Array<SelectableItem>;

    /**
     * Marks the field as required. With `searchable` the browser blocks the form submit while the search field is empty;
     * with the button trigger the requirement is only reported to assistive technologies, the submit is not blocked
     */
    required?: boolean;

    /**
     * Selected item kept by the parent. When the prop is passed, even as `undefined`, the selection
     * is controlled: it follows the prop and changes only when the prop does, picks are reported through `onSelect`.
     * Without it the selection is kept inside the component, starting from `defaultValue`
     */
    value?: Optional<SelectableItem>;

    /** Selected item at the first render when `value` is not passed */
    defaultValue?: Optional<SelectableItem>;

    /** Text of the trigger when nothing is selected */
    placeholder?: string;

    /** Hide component list when its opened and user click outside */
    hideOnOuterClick?: boolean;

    /**
     * Allow clearing the selection when an item is selected: by the (×) icon of the trigger
     * or, in a non-`searchable` component, by Delete or Backspace on the focused trigger
     */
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

    /**
     * With search, the form submits the visible text (query or selected displayValue).
     * Without search, the form submits the selected item's value under the same name.
     * A disabled dropdown is omitted in both modes. Keep the item from onSelect if a code is required.
     */
    searchable?: boolean;

    /**
     * Text which would be displayed when search query applied and no items found
     */
    noDataByQuery?: string;

    /**
     * Called with the picked item and with `undefined` when the selection is cleared:
     * by the (×) icon of a `deselectable` component or by an emptied search field of a `searchable` one.
     * Typing in the search field keeps the current selection
     */
    onSelect?: (item?: SelectableItem) => void;
}
