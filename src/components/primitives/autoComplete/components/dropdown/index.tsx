import { FC } from "react";

import { getClassName } from "@bodynarf/utils";

import { AutoCompleteItem } from "../..";

/** Props for the dropdown suggestions list */
type DropdownProps = {
    /** Identifier of the listbox: the input refers to it through `aria-controls` */
    listboxId: string;

    suggestions: AutoCompleteItem[];
    activeIndex: number;
    noResultsText: string;
    selectItem: (item: AutoCompleteItem) => void;
};

/** Dropdown suggestions list */
const AutoCompleteDropdown: FC<DropdownProps> = ({
    listboxId,
    suggestions,
    activeIndex,
    noResultsText,
    selectItem,
}) => (
    <div
        role="listbox"
        id={listboxId}
        className="bbr-autocomplete__dropdown"
    >
        {suggestions.length === 0
            ? (
                <div className="bbr-autocomplete__no-results">
                    {noResultsText}
                </div>
            )
            : suggestions.map((item, idx) => (
                <div
                    key={item.id}

                    role="option"
                    id={`${listboxId}-${idx}`}
                    aria-selected={idx === activeIndex}
                    className={getClassName([
                        "bbr-autocomplete__item",
                        idx === activeIndex ? "is-active" : "",
                    ])}
                    onMouseDown={e => {
                        // Keeps the focus in the input: the blur handler would close the list before the click
                        e.preventDefault();
                        selectItem(item);
                    }}
                >
                    {item.label}
                </div>
            ))
        }
    </div>
);

export default AutoCompleteDropdown;
