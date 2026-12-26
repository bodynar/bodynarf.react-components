import {
    type ChangeEvent,
    type CompositionEvent,
    type FocusEvent,
    type MouseEvent as ReactMouseEvent,
    type KeyboardEvent,
    useCallback,
    useEffect,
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

type OpenEvent = FocusEvent<HTMLInputElement> | ReactMouseEvent<HTMLInputElement>;

/** Return type of {@link useAutoComplete} */
export type UseAutoCompleteResult = {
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
    openDropdown: (event: OpenEvent) => void;

    /** Confirms selection of a suggestion item */
    selectItem: (item: AutoCompleteItem) => void;
};

/** Options accepted by {@link useAutoComplete} — a subset of {@link AutoCompleteProps} */
export type UseAutoCompleteOptions = Pick<
    AutoCompleteProps,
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
> & { interactive: boolean };

const defaultMaxSuggestions = 8;

const filterStaticItems = (items: AutoCompleteItem[] | undefined, query: string): AutoCompleteItem[] => {
    const lower = query.toLowerCase();

    return items?.filter((item) => item.label.toLowerCase().includes(lower)) ?? [];
};

const findBlurMatch = (candidates: AutoCompleteItem[], text: string, limit: number): AutoCompleteItem | undefined => {
    const lower = text.toLowerCase();
    const exact = candidates.find((item) => item.label.toLowerCase() === lower);
    const only = limit > 0 && candidates.length === 1 ? candidates[0] : undefined;
    return exact ?? (only?.label.toLowerCase().startsWith(lower) ? only : undefined);
};

/** Shared logic for AutoComplete variants */
export const useAutoComplete = ({
    value,
    items: staticItems,
    onSearch,
    searchKey,
    debounce: debounceMs = 300,
    onSelect,
    onValueChange,
    maxSuggestions: limit = defaultMaxSuggestions,
    isSearching: externalSearching = false,
    clearable = false,
    defaultValue = "",
    loading,
    interactive
}: UseAutoCompleteOptions): UseAutoCompleteResult => {
    const maxSuggestions = Number.isFinite(limit) ? Math.max(0, Math.floor(limit)) : defaultMaxSuggestions;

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

    // New object per keystroke: searching for the same text again must trigger the debounced effect
    const [searchRequest, setSearchRequest] = useState<SearchRequest | null>(null);

    /**
     * Text the suggestions are wanted for. It changes at the keystroke, before the new search starts
     * after the debounce, so a response to the previous text is not shown under the new one
     */
    const wantedQueryRef = useRef("");

    const interruptedQueryRef = useRef<string | undefined>(undefined);

    /** Number of the latest started search; a response to any other search is outdated */
    const searchNumber = useRef(0);

    const provider = useRef(onSearch);
    useIsomorphicLayoutEffect(() => {
        provider.current = onSearch;
    }, [onSearch]);

    // Invalidate pending answers on a source switch, a change in editability or unmount.
    useIsomorphicLayoutEffect(
        () => () => {
            searchNumber.current += 1;
            wantedQueryRef.current = "";
            interruptedQueryRef.current = undefined;
        },
        [source, interactive]
    );

    /** Cancels the search in flight and the request waiting for the debounce */
    const cancelSearch = useCallback(() => {
        searchNumber.current += 1;
        wantedQueryRef.current = "";
        interruptedQueryRef.current = undefined;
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

                const valid = Array.isArray(matches);
                setResults(valid ? { query, items: matches } : undefined);
                setIsOpen(valid);
                if (!valid) setActiveIndex(-1);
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
    const isOpen = useMemo(
        () => open && compositionText === undefined && results?.query === inputValue,
        [open, compositionText, results, inputValue]
    );
    // Only the displayed list is truncated. Blur must distinguish a unique match from a hidden second one.
    const matches = useMemo(() => {
        if (results?.query !== inputValue) return undefined;

        return source === null ? filterStaticItems(staticItems, inputValue) : results.items;
    }, [results, source, inputValue, staticItems]);
    const suggestions = useMemo(() => matches?.slice(0, maxSuggestions) ?? [], [matches, maxSuggestions]);

    /** A composition is in progress: the intermediate syllables are not searched for */
    const composingRef = useRef(false);
    /** Text of the last finished composition: the `input` event that follows `compositionend` in some browsers repeats it */
    const composedQueryRef = useRef<{ text: string; immediate: boolean } | undefined>(undefined);

    useIsomorphicLayoutEffect(() => {
        if (!interactive) {
            composingRef.current = false;
            composedQueryRef.current = undefined;
        }
    }, [interactive]);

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

    // Only resume work that the draft interrupted. Cached results and dismissed lists need no request.
    const pauseSearch = useCallback(() => {
        cancelSearch();
        interruptedQueryRef.current = searchRequest?.query ?? pending;
    }, [cancelSearch, searchRequest, pending]);

    const handleInputChange = useCallback(
        (e: ChangeEvent<HTMLInputElement>) => {
            const native = e.nativeEvent;
            const composing = "isComposing" in native && native.isComposing === true;

            if (composingRef.current || composing) {
                // A composition may already be in progress when this field starts receiving events.
                if (!composingRef.current && compositionText === undefined) pauseSearch();
                // Keep the draft visible without publishing or searching individual syllables.
                setCompositionText(e.target.value);
                return;
            }
            setCompositionText(undefined);

            const composed = composedQueryRef.current;
            composedQueryRef.current = undefined;

            const compositionInput = "inputType" in native && native.inputType === "insertFromComposition";
            if (composed && e.target.value === composed.text && (composed.immediate || compositionInput)) {
                return;
            }

            applyQuery(e.target.value);
        },
        [applyQuery, compositionText, pauseSearch]
    );

    const handleCompositionStart = useCallback(() => {
        composingRef.current = true;
        composedQueryRef.current = undefined;
        // Hide the current results until commit. Cancelling the draft can restore the same list.
        setCompositionText(inputValue);
        pauseSearch();
    }, [inputValue, pauseSearch]);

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

    const handleCompositionEnd = useCallback(
        (e: CompositionEvent<HTMLInputElement>) => {
            composingRef.current = false;
            setCompositionText(undefined);

            const text = e.currentTarget.value;
            // Later tasks must explicitly identify a composition commit. A paste of the same text is a new edit.
            const commit = { text, immediate: true };
            composedQueryRef.current = commit;
            queueMicrotask(() => {
                commit.immediate = false;
            });

            const interrupted = interruptedQueryRef.current;
            interruptedQueryRef.current = undefined;
            if (text === inputValue) {
                if (text === interrupted && document.activeElement === e.currentTarget) {
                    wantedQueryRef.current = text;
                    setSearchRequest({ query: text });
                }
                return;
            }
            if (document.activeElement === e.currentTarget) {
                applyQuery(text);
                return;
            }

            // Blur skipped the draft. Resolve static choices now, without starting a remote search.
            const validate = source === null && isNotNullOrEmpty(text);
            const match = validate ? findBlurMatch(filterStaticItems(staticItems, text), text, maxSuggestions) : undefined;
            if (match) {
                selectItem(match);
                return;
            }

            resetDropdown();
            setValue(text);
            setSelection(undefined);
            if (validate) setInvalidText(text);
            if (validate || selection || !isNotNullOrEmpty(text)) onSelect?.(undefined);
        },
        [applyQuery, inputValue, setValue, source, staticItems, maxSuggestions, selectItem, resetDropdown, selection, onSelect]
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
                // Escape retains only matches for the current text. Reopen without starting another search.
                if (
                    e.key === "ArrowDown" &&
                    suggestions.length > 0 &&
                    !e.nativeEvent.isComposing &&
                    !composingRef.current &&
                    compositionText === undefined
                ) {
                    e.preventDefault();
                    setIsOpen(true);
                    setActiveIndex(0);
                }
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
        [isOpen, suggestions, activeIndex, selectItem, dismissDropdown, compositionText]
    );

    const openDropdown = useCallback(
        (event: OpenEvent) => {
            // A new visit ends the grace period for a controlled choice that was never applied.
            if (event.type === "focus" && selection && !selectedItem) {
                setSelection(undefined);
            }

            if (composingRef.current || compositionText !== undefined || isOpen || isInternalSearching || !isNotNullOrEmpty(inputValue)) {
                return;
            }

            if (matches !== undefined) {
                setIsOpen(true);

                return;
            }

            // Focusing the field must not bypass a pending debounce or duplicate an external search.
            if (searchRequest?.query === inputValue || (source !== null && externalSearching)) {
                return;
            }

            wantedQueryRef.current = inputValue;
            search(inputValue);
        },
        [
            compositionText,
            isOpen,
            isInternalSearching,
            inputValue,
            matches,
            search,
            searchRequest,
            selection,
            selectedItem,
            source,
            externalSearching
        ]
    );

    const handleBlur = useCallback(() => {
        dismissDropdown();

        // A controlled parent can still be applying the choice made before blur.
        if (composingRef.current || compositionText !== undefined || isNotNullish(selection)) {
            return;
        }
        if (!isNotNullOrEmpty(inputValue)) {
            return;
        }

        // A cancelled or failed request says nothing about whether the text matches.
        if (source !== null && isNullish(matches)) return;

        // A static query can be resolved even if the debounce has not fired yet.
        const candidates = matches ?? filterStaticItems(staticItems, inputValue);
        const match = findBlurMatch(candidates, inputValue, maxSuggestions);

        if (isNotNullish(match)) {
            selectItem(match);

            return;
        }

        // Text that matches nothing is left in the field as invalid
        if (invalidText !== inputValue) {
            setInvalidText(inputValue);
            onSelect?.(undefined);
        }
    }, [
        selection,
        compositionText,
        inputValue,
        maxSuggestions,
        staticItems,
        selectItem,
        onSelect,
        dismissDropdown,
        source,
        matches,
        invalidText
    ]);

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

    const sourceChanged = !Object.is(previousSource, source);
    if (sourceChanged || (!interactive && (open || results || pending !== undefined || searchRequest))) {
        setSearchRequest(null);
        setPending(undefined);
        setResults(undefined);
        setIsOpen(false);
        setActiveIndex(-1);
    }
    if (!interactive && compositionText !== undefined) setCompositionText(undefined);

    if (sourceChanged) {
        setPreviousSource(source);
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

    const isSearching = externalSearching || isInternalSearching;

    const showClearButton = clearable && compositionText === undefined && isNotNullish(selectedItem) && !isSearching && !loading;

    return {
        inputValue: compositionText ?? inputValue,
        isOpen,
        isSearching,
        isInvalid: compositionText === undefined && invalidText === inputValue,
        activeIndex,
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
