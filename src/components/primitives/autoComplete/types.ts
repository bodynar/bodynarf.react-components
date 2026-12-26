import type { BaseInputElementProps, ElementWithAddons, TextFieldElement } from "@bbr/types";

/** A single suggestion item in the AutoComplete dropdown */
export type AutoCompleteItem = {
    /** Unique identifier */
    id: string;

    /** Text displayed in the dropdown list */
    label: string;

    /** Value stored when the item is selected (defaults to `label` if omitted) */
    value?: string;
};

/** AutoComplete component props */
export type AutoCompleteProps = BaseInputElementProps<string> &
    TextFieldElement & {
        /**
         * Text of the field kept by the parent. When it is set, the field is controlled: the shown text
         * follows it and changes only when it does; edits are reported through `onValueChange`.
         * To accept edits, update `value` in `onValueChange`. Without `value`, the field manages its text from `defaultValue`.
         * Once controlled, the field stays controlled when this prop becomes `undefined` again:
         * it shows an empty text then, not `defaultValue`
         */
        value?: string;

        /** Static list of suggestion items. Used when not providing `onSearch`. */
        items?: AutoCompleteItem[];

        /**
         * Debounce delay in milliseconds before `onSearch` is called.
         * @default 300
         */
        debounce?: number;

        /** Text shown when no suggestions match the query */
        noResultsText?: string;

        /**
         * Maximum number of suggestions to display. Fractions round down, negative limits become zero and non-finite limits use the default.
         * @default 8
         */
        maxSuggestions?: number;

        /**
         * Show a loading indicator while `onSearch` is in progress.
         * While true, focusing or clicking the field skips a new remote request. Typing still searches after the debounce.
         * Controlled externally or automatically when using async `onSearch`.
         */
        isSearching?: boolean;

        /**
         * Show a clear (×) button when an item is confirmed selected.
         * Clicking it resets the input and calls `onSelect(undefined)`.
         * Hidden while the field is `disabled` or `readonly`
         * @default false
         */
        clearable?: boolean;

        /** Title and accessible name of the clear (×) button. @default "Clear" */
        clearTitle?: string;

        /**
         * Change this key when switching search sources (e.g. a different account).
         * This cancels the debounce and drops pending answers, cached suggestions and the previous selection without resetting the text.
         * Passing a new inline `onSearch` callback alone keeps the current search.
         */
        searchKey?: string | number;

        /**
         * Searches for suggestions: called after the debounce when the user types, and at once
         * when the field gets focus with text and no cached result. Empty results are cached too.
         * Change `searchKey` to invalidate results when the data changes.
         * Use this for async/server-side search.
         * Return value is set as the suggestion list.
         * Only the result of the latest call is shown: a response that comes when its text
         * is no longer in the field, or after the field is left or cleared, is dropped.
         */
        onSearch?: (query: string) => Promise<AutoCompleteItem[]> | AutoCompleteItem[];

        /**
         * Called when the user selects a suggestion or picks the matching one by leaving the field,
         * and with `undefined` when the selection is cleared or the typed text matches nothing.
         * Static items are checked immediately on blur, even during debounce. An exact label wins,
         * otherwise only a single matching suggestion starting with the query can be selected.
         * A pending or failed remote search does not establish a mismatch on blur.
         */
        onSelect?: (item: AutoCompleteItem | undefined) => void;

        /**
         * Called when the input value changes: raw text while typing, the label of the selected item,
         * an empty string when the field is cleared
         */
        onValueChange?: (value: string) => void;
    } & ElementWithAddons;
