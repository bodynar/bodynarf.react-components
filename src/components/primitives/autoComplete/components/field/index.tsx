import { type FocusEvent, forwardRef, useCallback, useRef } from "react";

import { getClassName, isNotNullish } from "@bodynarf/utils";

import { useElementRef, useMergeRefs } from "@bbr/hooks";
import { ElementSize, ValidationStatus } from "@bbr/types";
import { getFieldAriaAttributes, getFieldHintId, getSizeClassName, getStyleClassName, mapDataAttributes } from "@bbr/utils";
import Icon from "@bbr/components/icon";
import InternalHint from "@bbr/internalComponent/hint";
import { renderControlWithAddons } from "@bbr/internalComponent/renderAddon";

import type { AutoCompleteProps } from "../../types";
import { useAutoComplete } from "../../component/useAutoComplete";
import AutoCompleteDropdown from "../dropdown";

/** Props of the autocomplete field: everything of {@link AutoCompleteProps} but the label, which the wrapper renders */
export type AutoCompleteFieldProps = Omit<AutoCompleteProps, "label"> & {
    /** Identifier of the input: the label and the hint refer to it */
    id: string;
};

/** Text input with a dropdown suggestions list */
const AutoCompleteField = forwardRef<HTMLInputElement, AutoCompleteFieldProps>(function AutoCompleteField(props, ref) {
    const {
        id,
        name,
        required,
        autoFocus,
        onFocus,
        placeholder,
        noResultsText = "No results",
        clearTitle = "Clear",
        disabled = false,
        readonly = false,
        rounded = false,
        size = ElementSize.Normal,
        style,
        hint,
        validationState,
        autoComplete,
        pattern,
        inputMode,
        className,
        title,
        data,
        addonLeft,
        addonRight,
        ...hookProps
    } = props;

    const interactive = !disabled && !readonly;

    const {
        inputValue,
        isOpen,
        isSearching,
        isInvalid,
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
    } = useAutoComplete({ ...hookProps, interactive });

    const inputRef = useElementRef<HTMLInputElement>();
    const mergedRef = useMergeRefs([ref, inputRef]);
    const clearing = useRef(false);

    const handleClearClick = useCallback(() => {
        // Restore keyboard focus before the button disappears, without searching for the old label.
        clearing.current = true;
        try {
            inputRef.current?.focus();
        } finally {
            clearing.current = false;
        }
        handleClear();
    }, [handleClear, inputRef]);

    const handleFocus = useCallback(
        (event: FocusEvent<HTMLInputElement>) => {
            onFocus?.(event);

            if (interactive && !clearing.current) {
                openDropdown(event);
            }
        },
        [onFocus, interactive, openDropdown]
    );

    const isFieldInvalid = isInvalid || validationState?.status === ValidationStatus.Invalid;

    const inputClassName = getClassName([
        "input",
        getSizeClassName(size, ElementSize.Normal),
        getStyleClassName(style, validationState),
        rounded ? "is-rounded" : "",
        isInvalid ? "bbr-autocomplete__input--invalid" : ""
    ]);

    const hasClear = showClearButton && interactive;

    const controlClassName = getClassName([
        "control",
        isSearching || !!hookProps.loading ? "is-loading" : "",
        hasClear ? "has-icons-right" : "",
        isNotNullish(addonLeft) || isNotNullish(addonRight) ? "is-expanded" : ""
    ]);

    const containerClassName = getClassName(["bbr-autocomplete", className]);

    const dataAttributes = mapDataAttributes(data);

    const listboxId = `${id}-listbox`;
    const fieldAriaAttributes = getFieldAriaAttributes(id, { hint, validationState });

    const inputControl = (
        <div className={controlClassName}>
            <input
                {...fieldAriaAttributes}

                id={id}
                type="text"
                title={title}
                ref={mergedRef}
                role="combobox"
                name={name ?? id}
                value={inputValue}

                pattern={pattern}
                required={required}
                disabled={disabled}
                readOnly={readonly}
                autoFocus={autoFocus}
                inputMode={inputMode}
                className={inputClassName}
                autoComplete={autoComplete ?? "off"}

                onFocus={handleFocus}
                placeholder={placeholder}

                onBlur={interactive ? handleBlur : undefined}
                onClick={interactive ? openDropdown : undefined}
                onKeyDown={interactive ? handleKeyDown : undefined}
                onChange={interactive ? handleInputChange : undefined}
                onCompositionEnd={interactive ? handleCompositionEnd : undefined}
                onCompositionStart={interactive ? handleCompositionStart : undefined}

                aria-expanded={isOpen}
                aria-haspopup="listbox"
                aria-autocomplete="list"
                aria-invalid={isFieldInvalid || undefined}
                aria-controls={isOpen ? listboxId : undefined}
                aria-activedescendant={isOpen && activeIndex >= 0 ? `${listboxId}-${activeIndex}` : undefined}
            />
            {hasClear ? (
                <button
                    type="button"
                    title={clearTitle}
                    aria-label={clearTitle}
                    onClick={handleClearClick}
                    onPointerDown={(e) => e.preventDefault()}
                    className="icon is-right bbr-autocomplete__clear"
                >
                    <Icon name="x-lg" />
                </button>
            ) : null}
        </div>
    );

    return (
        <>
            <div
                {...dataAttributes}

                title={title}
                ref={containerRef}
                className={containerClassName}
            >
                {renderControlWithAddons(inputControl, addonLeft, addonRight, size)}
                {isOpen ? (
                    <AutoCompleteDropdown
                        listboxId={listboxId}
                        selectItem={selectItem}
                        activeIndex={activeIndex}
                        suggestions={suggestions}
                        noResultsText={noResultsText}
                    />
                ) : null}
            </div>
            <InternalHint hint={hint} id={getFieldHintId(id)} validationState={validationState} />
        </>
    );
});

export default AutoCompleteField;
