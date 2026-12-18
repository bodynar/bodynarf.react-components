import { useCallback, useRef, useState, type FC, type KeyboardEvent } from "react";

import { getClassName, isNotNullish, isNullish } from "@bodynarf/utils";

import { mapDataAttributes } from "@bbr/utils";
import ToggleButton from "@bbr/components/toggleButton";

import "../../../styles/tokens.scss";
import "./style.scss";

import type { ToggleButtonGroupItem, ToggleButtonGroupProps } from "../types";

/** Normalize the incoming `value` / `defaultValue` into a list of selected values */
const normalizeValue = (value?: string | string[]): string[] => {
    if (isNullish(value) || value === "") {
        return [];
    }

    return Array.isArray(value) ? value : [value];
};

/**
 * ToggleButtonGroup component.
 * Group of attached toggle buttons with radio (`single`) or checkbox (`multiple`) behavior.
 * The group is a single stop in the Tab order: the arrow keys (`Left` / `Right`, or `Up` / `Down`
 * when vertical), `Home` and `End` move the focus to the neighboring, the first and the last
 * enabled button; in the `single` mode the button the focus has moved to gets selected
 */
const ToggleButtonGroup: FC<ToggleButtonGroupProps> = ({
    items,
    mode,
    value: controlledValue,
    defaultValue,
    onChange,
    style,
    size,
    outlined = false,
    rounded = false,
    vertical = false,
    disabled = false,
    deselectable = false,

    className,
    title,
    data
}) => {
    const isControlled = isNotNullish(controlledValue);

    const [internalValue, setInternalValue] = useState<string[]>(() => normalizeValue(defaultValue));

    const containerRef = useRef<HTMLDivElement>(null);

    const onItemToggle = useCallback(
        (item: ToggleButtonGroupItem, nextItemActive: boolean) => {
            const selectedValues = isControlled ? normalizeValue(controlledValue) : internalValue;

            if (mode === "single") {
                // radio behavior: a click on the active button keeps it selected, unless the group is deselectable
                if (!nextItemActive && !deselectable) {
                    return;
                }

                // moving the focus with the keyboard onto the selected button changes nothing
                if (nextItemActive && selectedValues.includes(item.value)) {
                    return;
                }

                if (!isControlled) {
                    setInternalValue(nextItemActive ? [item.value] : []);
                }

                onChange?.(nextItemActive ? item.value : "");

                return;
            }

            const isSelected = selectedValues.includes(item.value);

            const nextValues =
                nextItemActive && !isSelected
                    ? [...selectedValues, item.value]
                    : !nextItemActive && isSelected
                      ? selectedValues.filter((value) => value !== item.value)
                      : selectedValues;

            if (!isControlled) {
                setInternalValue(nextValues);
            }

            onChange?.(nextValues);
        },
        [mode, isControlled, controlledValue, internalValue, deselectable, onChange]
    );

    const onKeyDown = useCallback(
        (event: KeyboardEvent<HTMLDivElement>) => {
            const arrowKeys = vertical ? ["ArrowUp", "ArrowDown"] : ["ArrowLeft", "ArrowRight"];

            if (event.key !== "Home" && event.key !== "End" && !arrowKeys.includes(event.key)) {
                return;
            }

            event.preventDefault();

            const buttons = Array.from(containerRef.current?.children ?? []);
            const enabledIndexes = items.map((item, index) => (item.disabled ? -1 : index)).filter((index) => index !== -1);

            const focusedPosition = enabledIndexes.indexOf(buttons.indexOf(event.target as Element));
            const lastPosition = enabledIndexes.length - 1;

            const isEdgeKey = event.key === "Home" || event.key === "End";
            const isForward = event.key === arrowKeys[1] || event.key === "End";

            const nextPosition = isEdgeKey
                ? isForward
                    ? lastPosition
                    : 0
                : Math.min(lastPosition, Math.max(0, focusedPosition + (isForward ? 1 : -1)));

            const nextIndex = enabledIndexes[nextPosition];

            (buttons[nextIndex] as HTMLButtonElement | undefined)?.focus();

            if (mode === "single") {
                onItemToggle(items[nextIndex], true);
            }
        },
        [vertical, items, mode, onItemToggle]
    );

    const selectedValues = isControlled ? normalizeValue(controlledValue) : internalValue;

    // the group is one stop in the Tab order: the selected button gets it, or the first enabled one
    const tabStopValue =
        items.find((item) => !item.disabled && selectedValues.includes(item.value))?.value ?? items.find((item) => !item.disabled)?.value;

    const elClassName = getClassName([
        "bbr-toggle-button-group",
        "buttons",
        "has-addons",
        vertical ? "is-vertical" : "",
        rounded ? "bbr-toggle-button-group--rounded" : "",
        className
    ]);

    const dataAttributes = mapDataAttributes(data);

    return (
        <div
            {...dataAttributes}

            title={title}
            ref={containerRef}
            className={elClassName}

            onKeyDown={onKeyDown}
        >
            {items.map((item) => (
                <ToggleButton
                    key={item.value}

                    icon={item.icon}
                    title={item.title}
                    caption={item.caption}
                    disabled={item.disabled || disabled}

                    active={selectedValues.includes(item.value)}
                    onToggle={(nextItemActive) => onItemToggle(item, nextItemActive)}

                    size={size}
                    style={style}
                    outlined={outlined}
                    tabIndex={!disabled && item.value === tabStopValue ? 0 : -1}
                />
            ))}
        </div>
    );
};

export default ToggleButtonGroup;
