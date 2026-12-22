import { type ChangeEvent, type KeyboardEvent, forwardRef, type ForwardRefExoticComponent, type RefAttributes, useCallback } from "react";

import { getClassName } from "@bodynarf/utils";

import { ElementSize } from "@bbr/types";
import { useControllableState, useElementRef, useMergeRefs, useStableId } from "@bbr/hooks";
import { getSizeClassName, mapDataAttributes } from "@bbr/utils";
import Button, { ButtonStyle } from "@bbr/components/button";
import Icon from "@bbr/components/icon";

import "../../../styles/tokens.scss";
import "./style.scss";
import type { SearchProps } from "../types";

// The type of the constant is written out on purpose: without it the declaration of the package expands the props and loses their JSDoc
/** Search component. `ref` points at the `<input>` element */
const Search: ForwardRefExoticComponent<SearchProps & RefAttributes<HTMLInputElement>> = forwardRef<HTMLInputElement, SearchProps>(
    (
        {
            searchType,
            onSearch,
            onValueChange,
            caption,
            defaultValue = "",
            value,
            size = ElementSize.Normal,
            isLoading = false,
            rounded = false,
            disabled = false,
            autoFocus = false,
            required,
            searchButtonCaption = "Search",
            searchButtonTitle,
            showIcon = false,
            clearable = false,
            clearTitle = "Clear",
            name,
            id,
            autoComplete,
            pattern,
            inputMode,
            onBlur,
            onFocus,

            className,
            title,
            data
        },
        ref
    ) => {
        const elementId = useStableId(id);
        const inputRef = useElementRef<HTMLInputElement>();
        const mergedRef = useMergeRefs([ref, inputRef]);

        const [shownValue, setValue] = useControllableState<string>({
            value,
            defaultValue,
            // By typing the search runs on every edit, by button it runs on the click or on Enter only
            onValueChange:
                searchType === "byTyping"
                    ? (nextValue: string) => {
                          onValueChange?.(nextValue);
                          onSearch(nextValue);
                      }
                    : onValueChange
        });

        const onChange = useCallback((event: ChangeEvent<HTMLInputElement>) => setValue(event.target.value), [setValue]);

        const runSearch = useCallback(() => onSearch(shownValue ?? ""), [onSearch, shownValue]);

        const onKeyDown = useCallback(
            (event: KeyboardEvent<HTMLInputElement>) => {
                // Enter starts the search of the button type; a form around the field is not submitted then
                if (searchType === "byButton" && event.key === "Enter" && !event.nativeEvent.isComposing) {
                    event.preventDefault();
                    runSearch();
                }
            },
            [searchType, runSearch]
        );

        const onClear = useCallback(() => {
            setValue("");
            inputRef.current?.focus();
        }, [setValue, inputRef]);

        const inputName = name ?? elementId;

        const showClear = clearable && shownValue !== undefined && shownValue !== "" && !disabled && !isLoading;

        const elClassName: string = getClassName([
            "bbr-search",
            "control",
            className,
            getSizeClassName(size),
            isLoading ? "is-loading" : "",
            searchType === "byButton" ? "is-expanded" : "",
            showIcon ? "has-icons-left" : "",
            clearable ? "has-icons-right is-clearable" : ""
        ]);

        const inputClassName: string = getClassName(["input", getSizeClassName(size), rounded ? "is-rounded" : ""]);

        const sizeClassName = getSizeClassName(size);

        const dataAttributes = mapDataAttributes(data);

        const searchIcon = showIcon ? (
            <span className={`icon is-left ${sizeClassName}`}>
                <Icon size={size} name="search" />
            </span>
        ) : null;

        // Bulma makes every icon inside a control non-interactive, so the clear button resets that
        const clearButton = showClear ? (
            <button
                type="button"
                onClick={onClear}
                title={clearTitle}
                aria-label={clearTitle}
                className={`icon is-right ${sizeClassName} bbr-search__clear`}
            >
                <Icon size={size} name="x-lg" />
            </button>
        ) : null;

        const input = (
            <input
                {...dataAttributes}

                type="search"
                title={title}
                id={elementId}
                ref={mergedRef}
                onBlur={onBlur}
                name={inputName}
                onFocus={onFocus}
                pattern={pattern}
                onChange={onChange}
                required={required}
                disabled={disabled}
                aria-label={caption}
                onKeyDown={onKeyDown}
                autoFocus={autoFocus}
                placeholder={caption}
                inputMode={inputMode}
                value={shownValue ?? ""}
                className={inputClassName}
                autoComplete={autoComplete}
            />
        );

        const field = (
            <div className={elClassName}>
                {input}
                {searchIcon}
                {clearButton}
            </div>
        );

        if (searchType === "byButton") {
            return (
                <div className="field has-addons">
                    {field}
                    <div className="control">
                        <Button
                            size={size}
                            rounded={rounded}
                            disabled={disabled}
                            onClick={runSearch}
                            isLoading={isLoading}
                            style={ButtonStyle.Info}
                            title={searchButtonTitle}
                            caption={searchButtonCaption}
                        />
                    </div>
                </div>
            );
        }

        return <div className="field">{field}</div>;
    }
);

Search.displayName = "Search";

export default Search;
