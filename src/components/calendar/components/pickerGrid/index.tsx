import { FC, KeyboardEvent, useMemo } from "react";

import { getClassName, isNullish } from "@bodynarf/utils";

import { ElementRef, getTabStopIndex, useKeyboardNavigation } from "@bbr/hooks";

/** Option of the month or the year picker of the calendar */
export type CalendarPickerOption = {
    /** Stable key of the option */
    key: number;

    /** Text of the option */
    caption: string;

    /** Whether the option is the selected one */
    selected: boolean;

    /** Whether the option matches the current month or year */
    current: boolean;

    /** Whether the option cannot be picked */
    disabled: boolean;

    /** Called when the option is picked */
    handleSelect: () => void;
};

/** Props of the picker grid */
export type CalendarPickerGridProps = {
    /** Identifier of the listbox, referred to through `aria-controls` of the header caption */
    id: string;

    /** Accessible name of the listbox */
    ariaLabel: string;

    /** Number of columns of the grid: ArrowDown and ArrowUp move the focus by a row */
    columns: number;

    /** Ref of the listbox */
    containerRef: ElementRef<HTMLDivElement>;

    /** Options to pick from */
    options: Array<CalendarPickerOption>;

    /** Whether the whole calendar is disabled: no option can be picked */
    disabled?: boolean;

    /** Called when Escape is pressed inside the listbox */
    onEscape: () => void;
};

/** Selector of the options inside the grid */
const optionSelector = "[role='option']";

/**
 * Grid of the months or of the years: a listbox with a single Tab stop.
 * The arrows, Home and End move the focus, Enter and Space pick the focused option
 */
const CalendarPickerGrid: FC<CalendarPickerGridProps> = ({
    id, ariaLabel, columns, containerRef, options,
    disabled = false,
    onEscape,
}) => {
    const { handleKeyDown: handleNavigation } = useKeyboardNavigation({
        containerRef,
        itemSelector: optionSelector,
        orientation: "horizontal",
    });

    const tabStopIndex = useMemo(() => getTabStopIndex(options), [options]);

    const onKeyDown = (event: KeyboardEvent<HTMLDivElement>): void => {
        if (event.key === "Escape") {
            event.preventDefault();

            onEscape();

            return;
        }

        // The grid is flat in the DOM: the vertical arrows move the focus by a row of options
        if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            const container = containerRef.current;

            if (isNullish(container) || event.target === container) {
                return;
            }

            const items = Array.from(container.querySelectorAll<HTMLElement>(optionSelector));
            const currentIndex = items.indexOf(event.target as HTMLElement);

            if (currentIndex === -1) {
                return;
            }

            const step = event.key === "ArrowDown" ? columns : -columns;
            const target = items[currentIndex + step];

            if (isNullish(target) || target.hasAttribute("disabled")) {
                return;
            }

            event.preventDefault();
            target.focus();

            return;
        }

        handleNavigation(event);
    };

    return (
        <div
            id={id}
            role="listbox"
            ref={containerRef}
            onKeyDown={onKeyDown}
            aria-label={ariaLabel}
            className="bbr-calendar__picker"
        >
            {options.map((option, index) => {
                const itemClassName = getClassName([
                    "bbr-calendar__picker-item",
                    option.selected ? "bbr-calendar__picker-item--selected" : "",
                    option.current && !option.selected ? "bbr-calendar__picker-item--current" : "",
                    option.disabled ? "bbr-calendar__picker-item--disabled" : "",
                ]);

                return (
                    <button
                        key={option.key}

                        type="button"
                        role="option"
                        className={itemClassName}
                        id={`${id}-${option.key}`}
                        onClick={option.handleSelect}
                        aria-selected={option.selected}
                        disabled={disabled || option.disabled}
                        tabIndex={index === tabStopIndex && !disabled ? 0 : -1}
                        aria-disabled={disabled || option.disabled || undefined}
                    >
                        {option.caption}
                    </button>
                );
            })}
        </div>
    );
};

export default CalendarPickerGrid;
