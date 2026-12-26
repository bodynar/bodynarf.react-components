import { type FC, type KeyboardEvent, useRef, useState } from "react";

import { getClassName, isNotNullish, isNullish } from "@bodynarf/utils";

import { mapDataAttributes } from "@bbr/utils";
import ToggleButton from "@bbr/components/toggleButton";

import "../../../styles/tokens.scss";
import "./style.scss";

import type { ToggleButtonGroupItem, ToggleButtonGroupProps } from "../types";
import {
    isMultipleModeProps,
    isSingleModeProps,
    normalizeValue,
    reportMultipleChange,
    reportSingleChange,
    toggleMultipleValue,
    toggleSingleValue
} from "../utils";

/**
 * ToggleButtonGroup component.
 * Group of attached toggle buttons with radio (`single`) or checkbox (`multiple`) behavior.
 * The group is a single stop in the Tab order: the arrow keys (`Left` / `Right`, or `Up` / `Down`
 * when vertical), `Home` and `End` move the focus to the neighboring, the first and the last
 * enabled button; in the `single` mode the button the focus has moved to gets selected.
 * The group is a `radiogroup` in the `single` mode and a `group` in the `multiple` mode
 */
const ToggleButtonGroup: FC<ToggleButtonGroupProps> = (props) => {
    const {
        items,
        mode,
        value: controlledValue,
        defaultValue,
        style,
        size,
        outlined = false,
        rounded = false,
        vertical = false,
        disabled = false,
        deselectable = false,

        className,
        title,
        ariaLabel,
        data
    } = props;

    const isControlled = isNotNullish(controlledValue);

    const [internalValue, setInternalValue] = useState<string[]>(() => normalizeValue(defaultValue));

    const containerRef = useRef<HTMLDivElement>(null);

    const selectedValues = isControlled ? normalizeValue(controlledValue) : internalValue;

    const onItemToggle = (item: ToggleButtonGroupItem, nextItemActive: boolean): void => {
        if (isSingleModeProps(props)) {
            const nextValue = toggleSingleValue(item.value, nextItemActive, selectedValues, deselectable);

            if (isNullish(nextValue)) {
                return;
            }

            if (!isControlled) {
                setInternalValue(nextValue === "" ? [] : [nextValue]);
            }

            reportSingleChange(props, nextValue);

            return;
        }

        const nextValues = toggleMultipleValue(item.value, nextItemActive, selectedValues);

        if (!isControlled) {
            setInternalValue(nextValues);
        }

        if (isMultipleModeProps(props)) {
            reportMultipleChange(props, nextValues);
        }
    };

    const onKeyDown = (event: KeyboardEvent<HTMLDivElement>): void => {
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

        // Every button is disabled: there is nothing to move to
        if (isNullish(nextIndex)) {
            return;
        }

        (buttons[nextIndex] as HTMLButtonElement | undefined)?.focus();

        if (mode === "single") {
            onItemToggle(items[nextIndex]!, true);
        }
    };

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
            onKeyDown={onKeyDown}
            aria-label={ariaLabel}
            className={elClassName}

            role={mode === "single" ? "radiogroup" : "group"}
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
                    role={mode === "single" ? "radio" : undefined}
                    tabIndex={!disabled && item.value === tabStopValue ? 0 : -1}
                />
            ))}
        </div>
    );
};

export default ToggleButtonGroup;
