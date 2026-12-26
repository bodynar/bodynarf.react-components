import {
    type ChangeEvent,
    type CompositionEvent,
    type KeyboardEvent,
    useCallback,
    useEffect,
    useId,
    useMemo,
    useRef,
    useState
} from "react";

import { isNotNullish, isNullish, isNotNullOrEmpty } from "@bodynarf/utils";

import { useControllableState, useIsomorphicLayoutEffect, useEventListener, useElementRef, type ElementRef } from "@bbr/hooks";

import type { AutoCompleteItem, AutoCompleteProps } from "../types";

/** Search request created by the input change handler and executed after the debounce delay */
type SearchRequest = {
    /** Text to search for */
    query: string;
};

/** Return type of {@link useAutoComplete} */
export type UseAutoCompleteResult = {
    /** Unique HTML `id` for the `<input>` element */
    inputId: string;

    /** Unique HTML `id` for the suggestions listbox */
    listboxId: string;

    /** Current text inside the input */
    inputValue: string;

    /** Whether the suggestions dropdown is visible */
    isOpen: boolean;

    /** Whether a search operation is in progress (internal or external) */
    isSearching: boolean;

    /** Whether the current input text failed blur validation */
    isInvalid: boolean;

    /** Index of the keyboard-highlighted suggestion (`-1` when none) */
    activeIndex: number;

    /** Currently confirmed selected item, if any */
    selectedItem: AutoCompleteItem | undefined;

    /** Filtered / fetched suggestion list */
    suggestions: AutoCompleteItem[];

    /** Whether the clear (×) button should be rendered */
    showClearButton: boolean;

    /** Ref to attach to the root container element (used for outside-click detection) */
    containerRef: ElementRef<HTMLDivElement>;

    /** Handler for `<input onChange>` — updates value, triggers debounced search. Does nothing while a composition is on */
    handleInputChange: (e: ChangeEvent<HTMLInputElement>) => void;

    /** Handler for `<input onCompositionStart>` */
    handleCompositionStart: () => void;

    /** Handler for `<input onCompositionEnd>` — the finished text is handled as one change */
    handleCompositionEnd: (e: CompositionEvent<HTMLInputElement>) => void;

    /** Handler for `<input onKeyDown>` — arrow navigation, Enter, Escape */
    handleKeyDown: (e: KeyboardEvent<HTMLInputElement>) => void;

    /** Handler for `<input onBlur>` — closes the dropdown, cancels the pending search and auto-selects */
    handleBlur: () => void;

    /** Clears the input and resets selection */
    handleClear: () => void;

    /** Opens the dropdown on focus / click */
    openDropdown: (event: { type: string }) => void;

    /** Confirms selection of a suggestion item */
    selectItem: (item: AutoCompleteItem) => void;
};

/** Options accepted by {@link useAutoComplete} — a subset of {@link AutoCompleteProps} */
export type UseAutoCompleteOptions = Pick<
    AutoCompleteProps,
    | "id"
    | "value"
    | "items"
    | "onSearch"
    | "searchKey"
    | "debounce"
    | "onSelect"
    | "onValueChange"
    | "maxSuggestions"
    | "isSearching"
    | "clearable"
    | "defaultValue"
    | "loading"
>;

const filterStaticItems = (items: AutoCompleteItem[] | undefined, query: string, maxSuggestions: number): AutoCompleteItem[] => {
    if (isNullish(items)) {
        return [];
    }

    if (!isNotNullOrEmpty(query)) {
        return items.slice(0, maxSuggestions);
    }

    const lower = query.toLowerCase();

    return items.filter((item) => item.label.toLowerCase().includes(lower)).slice(0, maxSuggestions);
};

/** Shared logic for AutoComplete variants */
export const useAutoComplete = ({
    id,
    value,
    items: staticItems,
    onSearch,
    searchKey,
    debounce: debounceMs = 300,
    onSelect,
    onValueChange,
    maxSuggestions: limit = 8,
    isSearching: externalSearching = false,
    clearable = false,
    defaultValue = "",
    loading
}: UseAutoCompleteOptions): UseAutoCompleteResult => {
    const maxSuggestions = Number.isFinite(limit) ? Math.max(0, Math.floor(limit)) : 8;

    // Static lists use null. An unkeyed search uses undefined.
    const source = useMemo(() => (isNullish(onSearch) ? null : searchKey), [onSearch, searchKey]);
    const [previousSource, setPreviousSource] = useState(source);
    const [results, setResults] = useState<{ query: string; items?: AutoCompleteItem[] }>();
    const [open, setIsOpen] = useState(false);
    const [pending, setPending] = useState<string>();
    const [activeIndex, setActiveIndex] = useState(-1);
    const [selection, setSelection] = useState<{ item: AutoCompleteItem; text: string }>();
    const [compositionText, setCompositionText] = useState<string>();
    const [invalidText, setInvalidText] = useState<string>();

    const [shownValue, setValue] = useControllableState<string>({ value, defaultValue, onValueChange });

    const containerRef = useElementRef<HTMLDivElement>();

    const generatedId = useId();

    // New object per keystroke: searching for the same text again must trigger the debounced effect
    const [searchRequest, setSearchRequest] = useState<SearchRequest | null>(null);

    /**
     * Text the suggestions are wanted for. It changes at the keystroke, before the new search starts
     * after the debounce, so a response to the previous text is not shown under the new one
     */
    const wantedQueryRef = useRef("");

    /** Number of the latest started search; a response to any other search is outdated */
    const searchNumber = useRef(0);

    const provider = useRef(onSearch);
    useIsomorphicLayoutEffect(() => {
        provider.current = onSearch;
    }, [onSearch]);

    // Invalidate pending answers on a source switch or unmount, not on every inline callback.
    useIsomorphicLayoutEffect(
        () => () => {
            searchNumber.current += 1;
            wantedQueryRef.current = "";
        },
        [source]
    );

    /** Cancels the search in flight and the request waiting for the debounce */
    const cancelSearch = useCallback(() => {
        searchNumber.current += 1;
        wantedQueryRef.current = "";
        setPending(undefined);
        setSearchRequest(null);
    }, []);

    const search = useCallback((query: string): void => {
        const searchFn = provider.current;
        const currentSearchNumber = ++searchNumber.current;

        if (isNullish(searchFn)) {
            setPending(undefined);
            setResults({ query });
            setIsOpen(true);

            return;
        }

        setPending(query);

        Promise.resolve()
            .then(() => searchFn(query))
            .then((matches) => {
                if (currentSearchNumber !== searchNumber.current || query !== wantedQueryRef.current) {
                    return;
                }

                setResults({ query, items: matches });
                setIsOpen(true);
            })
            .catch(() => {
                if (currentSearchNumber === searchNumber.current) {
                    setResults(undefined);
                    setActiveIndex(-1);
                    setIsOpen(false);
                }
            })
            .finally(() => {
                if (currentSearchNumber === searchNumber.current) {
                    setPending(undefined);
                }
            });
    }, []);

    const resetDropdown = useCallback(() => {
        cancelSearch();
        setResults(undefined);
        setIsOpen(false);
        setActiveIndex(-1);
        setInvalidText(undefined);
    }, [cancelSearch]);

    useEffect(() => {
        if (isNullish(searchRequest)) return undefined;

        const timer = setTimeout(() => {
            setSearchRequest(null);
            if (wantedQueryRef.current === searchRequest.query) search(searchRequest.query);
        }, debounceMs);

        return () => clearTimeout(timer);
    }, [debounceMs, searchRequest, search]);

    const inputValue = useMemo(() => shownValue ?? "", [shownValue]);
    const selectedItem = useMemo(() => (selection?.item.label === inputValue ? selection.item : undefined), [selection, inputValue]);
    const isInternalSearching = useMemo(() => pending === inputValue, [pending, inputValue]);
    const isOpen = useMemo(() => open && results?.query === inputValue, [open, results, inputValue]);
    const suggestions = useMemo(() => {
        if (results?.query !== inputValue) return [];

        return results.items?.slice(0, maxSuggestions) ?? filterStaticItems(staticItems, inputValue, maxSuggestions);
    }, [results, inputValue, staticItems, maxSuggestions]);

    /** A composition is in progress: the intermediate syllables are not searched for */
    const composingRef = useRef(false);
    /** Text of the last finished composition: the `input` event that follows `compositionend` in some browsers repeats it */
    const composedQueryRef = useRef<string | undefined>(undefined);

    const applyQuery = useCallback(
        (query: string) => {
            resetDropdown();
            setValue(query);
            setSelection(undefined);

            if (!isNotNullOrEmpty(query)) {
                onSelect?.(undefined);

                return;
            }

            wantedQueryRef.current = query;
            setSearchRequest({ query });
        },
        [setValue, onSelect, resetDropdown]
    );

    const handleInputChange = useCallback(
        (e: ChangeEvent<HTMLInputElement>) => {
            const native = e.nativeEvent as InputEvent;

            if (composingRef.current) {
                // Keep the draft visible without publishing or searching individual syllables.
                setCompositionText(e.target.value);
                return;
            }
            if (native.isComposing === true) {
                return;
            }

            const composed = composedQueryRef.current;
            composedQueryRef.current = undefined;

            if (e.target.value === composed) {
                return;
            }

            applyQuery(e.target.value);
        },
        [applyQuery]
    );

    const handleCompositionStart = useCallback(() => {
        composingRef.current = true;
        resetDropdown();
    }, [resetDropdown]);

    const handleCompositionEnd = useCallback(
        (e: CompositionEvent<HTMLInputElement>) => {
            composingRef.current = false;
            setCompositionText(undefined);

            const text = e.currentTarget.value;
            composedQueryRef.current = text;

            if (text === inputValue) return;

            // Some IMEs commit after blur. Keep the edit without opening a new search.
            if (document.activeElement !== e.currentTarget) {
                setValue(text);
                setSelection(undefined);
                return;
            }

            applyQuery(text);
        },
        [applyQuery, inputValue, setValue]
    );

    const selectItem = useCallback(
        (item: AutoCompleteItem) => {
            if (selectedItem?.id !== item.id) {
                setValue(item.label);
                onSelect?.(item);
                setSelection({ item, text: inputValue });
            }

            resetDropdown();
        },
        [selectedItem, inputValue, onSelect, setValue, resetDropdown]
    );

    const handleClear = useCallback(() => {
        // An empty field is not reported as changed
        if (inputValue !== "") {
            setValue("");
        }

        setSelection(undefined);
        resetDropdown();
        onSelect?.(undefined);
    }, [inputValue, onSelect, setValue, resetDropdown]);

    const dismissDropdown = useCallback(() => {
        // Keep cached suggestions for the next focus, but discard any outstanding request.
        cancelSearch();
        setIsOpen(false);
        setActiveIndex(-1);
    }, [cancelSearch]);

    const handleKeyDown = useCallback(
        (e: KeyboardEvent<HTMLInputElement>) => {
            if (e.key === "Escape") {
                dismissDropdown();

                return;
            }

            if (!isOpen) {
                return;
            }

            if (e.key === "ArrowDown") {
                e.preventDefault();
                setActiveIndex((prev) => Math.min(prev + 1, suggestions.length - 1));
            } else if (e.key === "ArrowUp") {
                e.preventDefault();
                setActiveIndex((prev) => Math.max(prev - 1, -1));
            } else if (e.key === "Home") {
                e.preventDefault();
                setActiveIndex(suggestions.length > 0 ? 0 : -1);
            } else if (e.key === "End") {
                e.preventDefault();
                setActiveIndex(suggestions.length - 1);
            } else if (e.key === "Enter" && activeIndex >= 0 && !e.nativeEvent.isComposing) {
                e.preventDefault();

                // The suggestion may be gone: the list has changed since the index was set
                const suggestion = suggestions[activeIndex];

                if (isNotNullish(suggestion)) {
                    selectItem(suggestion);
                }
            }
        },
        [isOpen, suggestions, activeIndex, selectItem, dismissDropdown]
    );

    const openDropdown = useCallback(
        (event: { type: string }) => {
            // A new visit ends the grace period for a controlled choice that was never applied.
            if (event.type === "focus" && selection && !selectedItem) {
                setSelection(undefined);
            }

            if (composingRef.current || isOpen || isInternalSearching || !isNotNullOrEmpty(inputValue)) {
                return;
            }

            if (suggestions.length > 0) {
                setIsOpen(true);

                return;
            }

            // A click in the focused field must not bypass a pending debounce.
            if (searchRequest?.query === inputValue) {
                return;
            }

            wantedQueryRef.current = inputValue;
            search(inputValue);
        },
        [isOpen, isInternalSearching, inputValue, suggestions, search, searchRequest, selection, selectedItem]
    );

    const handleBlur = useCallback(() => {
        dismissDropdown();

        // A controlled parent can still be applying the choice made before blur.
        if (composingRef.current || isNotNullish(selection)) {
            return;
        }
        if (!isNotNullOrEmpty(inputValue)) {
            return;
        }

        // A cancelled or failed request says nothing about whether the text matches.
        if (source !== null && results?.query !== inputValue) {
            return;
        }

        const lower = inputValue.toLowerCase();
        if (source === null && isNotNullish(staticItems)) {
            const exactMatch = staticItems.find((item) => item.label.toLowerCase() === lower);

            if (isNotNullish(exactMatch)) {
                selectItem(exactMatch);

                return;
            }
        }

        const exactInSuggestions = suggestions.find((item) => item.label.toLowerCase() === lower);

        if (isNotNullish(exactInSuggestions)) {
            selectItem(exactInSuggestions);

            return;
        }

        const onlySuggestion = suggestions.length === 1 ? suggestions[0] : undefined;

        if (isNotNullish(onlySuggestion) && onlySuggestion.label.toLowerCase().startsWith(lower)) {
            selectItem(onlySuggestion);

            return;
        }

        // Text that matches nothing is left in the field as invalid
        if (invalidText !== inputValue) {
            setInvalidText(inputValue);
            onSelect?.(undefined);
        }
    }, [selection, inputValue, suggestions, staticItems, selectItem, onSelect, dismissDropdown, source, results, invalidText]);

    const onDocumentClick = useCallback(
        (event: MouseEvent) => {
            if (!open && !pending && isNullish(searchRequest)) {
                return;
            }

            if (!containerRef.current?.contains(event.target as Node)) {
                dismissDropdown();
            }
        },
        [open, pending, searchRequest, dismissDropdown, containerRef]
    );

    useEventListener("click", onDocumentClick, "document");

    if (!Object.is(previousSource, source)) {
        setPreviousSource(source);
        setSearchRequest(null);
        setPending(undefined);
        setResults(undefined);
        setIsOpen(false);
        setActiveIndex(-1);
        setInvalidText(undefined);
        setSelection(undefined);
    } else if (selection && selection.text !== inputValue) {
        // Confirm a delayed label or forget the choice before a later edit can revive it.
        setSelection(selectedItem ? { item: selectedItem, text: inputValue } : undefined);
    }

    if (invalidText !== undefined && invalidText !== inputValue) {
        setInvalidText(undefined);
    }

    if (activeIndex >= suggestions.length) {
        setActiveIndex(-1);
    }

    const inputId = id ?? `autocomplete-input-${generatedId.replace(/:/g, "")}`;
    const listboxId = `${inputId}-listbox`;

    const isSearching = externalSearching || isInternalSearching;

    const showClearButton = clearable && isNotNullish(selectedItem) && !isSearching && !loading;

    return {
        inputId,
        listboxId,
        inputValue: compositionText ?? inputValue,
        isOpen,
        isSearching,
        isInvalid: invalidText === inputValue,
        activeIndex,
        selectedItem,
        suggestions,
        showClearButton,
        containerRef,

        handleInputChange,
        handleCompositionStart,
        handleCompositionEnd,
        handleKeyDown,
        handleBlur,
        handleClear,
        openDropdown,
        selectItem
    };
};
