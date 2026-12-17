import { ChipProps } from "../chip";
import { DropdownProps, SelectableItem } from "../dropdown";
import { CheckBoxProps } from "../primitives";

/** Single multiselect item that user can select */
export type MultiselectItem = SelectableItem & {
    /**
     * Is item selected. Read once, at the first render in the uncontrolled mode, when `defaultValue` is not set.
     * The component never changes it: the current selection comes from `value` or from `onChange` / `onClear`
     */
    selected: boolean;
};

/** Props type of `Multiselect` */
export type MultiselectProps = Omit<
    DropdownProps,
    | "items" | "onSelect" | "searchable"
    | "value" | "deselectable" | "defaultValue"
> & {
    /** Items which can be selected */
    items: Array<MultiselectItem>;

    /**
     * Identifiers of selected items. Makes the component controlled: the selection follows this prop
     * and changes only when it does; selection updates are reported via `onChange` / `onClear`.
     *
     * When omitted — component works in uncontrolled mode: state is kept inside and
     * initialized from `defaultValue` or, when it is not set, from `items[].selected`.
     * @example value: ["item-1", "item-2"]
     */
    value?: Array<string>;

    /**
     * Identifiers of the initially selected items in the uncontrolled mode (`value` is not set).
     * Replaces `items[].selected` as the source of the initial selection
     */
    defaultValue?: Array<string>;

    /**
     * Caption for label when some items are selected
     * @example selectionCaption: "selected: {0}"
     * @description Supports only 1 string parameter for number of selected items. Default is `{0} items selected`
     */
    selectionCaption?: string;

    /** Customization for checkbox */
    checkboxConfig?: Pick<
        CheckBoxProps,
        | "block" | "className" | "data"
        | "fixBackgroundColor" | "hasBackgroundColor"
        | "style" | "withoutBorder"
        | "rounded"
    >;

    /**
     * Placeholder for search input. Works only with `searchable`
     * @default "Search..."
     */
    searchPlaceholder?: string;

    /** Configuration for result display mode */
    resultDisplayConfig?: MultiselectResultDisplayConfig;

    /**
     * Show the search field above the items: the items are filtered by their text.
     * Hidden by default: set to `true` to show it. The search is reset every time the list closes
     */
    searchable?: boolean;

    /**
     * Handler of changing select state of item. `items[].selected` is not changed by the component:
     * the flag of the item is the state before the change
     * @param item Item that triggered event
     * @param selected New select flag value
     */
    onChange: (item: MultiselectItem, selected: boolean) => void;

    /**
     * Handler of clearing the whole selection: by the (×) icon of the trigger
     * or by Delete / Backspace on the focused trigger. The (×) icon is shown only when the handler is set
     */
    onClear?: () => void;

    /**
     * Accessible name of the (×) control that clears the selection.
     * Works only with chips inside the trigger (`resultDisplayConfig.position: "label"`), where it is a button of its own
     * @default "Clear selection"
     */
    clearLabel?: string;
};

/** Configuration for result display mode when using chips */
export type MultiselectResultAsChipDisplayConfig =
    & Omit<ChipProps, "content" | "size" | "onRemove">
    & {
        /** Position of chips label */
        position: "label" | "belowLabel";

        /** Custom class name for the container of chips */
        containerClassName?: string;
    };

/**
 * Display mode for selected items in `Multiselect`
 * - `"default"`: shows selected items as a summary text in the label (e.g. "3 items selected")
 * - `MultiselectResultAsChipDisplayConfig`: shows selected items as chips below the label, with the provided configuration for chip appearance
 */
export type MultiselectResultDisplayConfig = "default" | MultiselectResultAsChipDisplayConfig;
