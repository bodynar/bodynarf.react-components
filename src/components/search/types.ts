import type {
    BaseElementProps,
    BaseInputElementProps,
    BlurableElement,
    DisableableElement,
    RoundedElement,
    SizableElement,
    TextFieldElement
} from "@bbr/types";

/** Search component props type */
export type SearchProps = BaseElementProps &
    SizableElement &
    RoundedElement &
    DisableableElement &
    Pick<BaseInputElementProps<string>, "id" | "name" | "required" | "onFocus"> &
    BlurableElement &
    TextFieldElement & {
        /**
         * When the search runs: `byTyping` — on every edit, `byButton` — by the button
         * next to the field or by Enter in it
         */
        searchType: "byTyping" | "byButton";

        /** Caption of the field: its placeholder and its accessible name */
        caption: string;

        /** Initial search value. Works only when `value` is not set */
        defaultValue?: string;

        /**
         * Current search value. When set, the field is controlled: the shown text
         * follows it and changes only when it changes; edits are reported via `onValueChange`.
         *
         * When omitted — uncontrolled mode, the value is kept from `defaultValue`.
         * Once controlled, the field stays controlled when this prop becomes `undefined` again:
         * it shows an empty text then, not `defaultValue`
         */
        value?: string;

        /** Should loading icon be displayed in search bar */
        isLoading?: boolean;

        /**
         * Set focus on search field after render
         *
         * !NOTE! Only 1 element at page can have this flag
         */
        autoFocus?: boolean;

        /**
         * Caption for search button.
         * Visible only in `searchType = "byButton"`
         * @default "Search"
         */
        searchButtonCaption?: string;

        /**
         * Title for search button.
         * Visible only in `searchType = "byButton"`
         */
        searchButtonTitle?: string;

        /**
         * Should search icon (magnifying glass) be displayed
         * @default false
         */
        showIcon?: boolean;

        /**
         * Show a clear button inside the field while it has a value;
         * the native cancel button of the search field is hidden then.
         * @default false
         */
        clearable?: boolean;

        /**
         * Title of the clear button; also its accessible name.
         * Works only when `clearable` is true.
         * @default "Clear"
         */
        clearTitle?: string;

        /**
         * Search handler. With `searchType="byTyping"` it is called on every edit,
         * with `searchType="byButton"` — by the button click and by Enter in the field
         */
        onSearch: (searchPattern: string) => void;

        /**
         * Called with the field text on every edit, in both search types.
         * With `searchType="byButton"` it is the only report of typing: a controlled `value` needs it
         */
        onValueChange?: (value: string) => void;
    };
