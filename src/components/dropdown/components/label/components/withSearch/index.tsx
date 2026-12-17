import { ChangeEvent, forwardRef, useCallback, MouseEvent } from "react";

import { getClassName, isNotNullish, isNullOrEmpty } from "@bodynarf/utils";

import { ElementSize } from "@bbr/types";
import Icon from "@bbr/components/icon";

import { DropdownLabelProps } from "../../component";

import "../../../../../../styles/tokens.scss";
import "./style.scss";

/** Dropdown trigger with a search field instead of the caption */
const DropdownLabelWithSearch = forwardRef<HTMLInputElement, DropdownLabelProps>(function DropdownLabelWithSearch(props, ref) {
    const {
        id, listboxId, name, required, disabled, autoFocus, fieldAriaAttributes,
        caption, className, deselectable,
        lastSearch, onSearchChange, isListVisible,
        selectedItem, onFocus, onBlur, onClick, onKeyDown,
    } = props;

    const elClassName = getClassName([
        "button",
        "dropdown-trigger",
        "bbr-dropdown__label",
        isNullOrEmpty(className) ? "" : `${className}--md`, // "success--md" OR "danger--md", check dropdown/component/style.scss
        "bbr-dropdown__search",
    ]);

    const onChange = useCallback(
        (event: ChangeEvent<HTMLInputElement>) => onSearchChange(event.target.value),
        [onSearchChange]
    );

    const containerOnClick = useCallback(
        (event: MouseEvent<HTMLElement>) => {
            event.stopPropagation();

            const target = event.target as HTMLElement;

            // A click on the arrow toggles the list, a click elsewhere inside the open trigger keeps it open
            if (target.nodeName !== "I" && isListVisible) {
                return;
            }

            onClick(event);
        },
        [isListVisible, onClick]
    );

    const inputClassName = getClassName([
        "input",
        deselectable && isNotNullish(selectedItem) ? "px-2" : "pl-0",
    ]);

    return (
        // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions -- the keyboard works with the field inside, the click serves the mouse only
        <div
            className={elClassName}
            onClick={containerOnClick}
        >
            {deselectable && isNotNullish(selectedItem)
                ? (
                    <Icon
                        name="plus-lg"
                        size={ElementSize.Medium}
                    />
                )
                : null}
            <input
                {...fieldAriaAttributes}

                id={id}
                ref={ref}
                name={name}
                type="text"
                role="combobox"
                onBlur={onBlur}
                onFocus={onFocus}
                autoComplete="off"
                disabled={disabled}
                required={required}
                onChange={onChange}
                onKeyDown={onKeyDown}
                autoFocus={autoFocus}
                placeholder={caption}
                aria-haspopup="listbox"
                aria-autocomplete="list"
                aria-controls={listboxId}
                className={inputClassName}
                aria-expanded={isListVisible}
                value={lastSearch || selectedItem?.displayValue || ""}
            />
            <Icon
                name="arrow-down"
                size={ElementSize.Medium}
            />
        </div>
    );
});

export default DropdownLabelWithSearch;
