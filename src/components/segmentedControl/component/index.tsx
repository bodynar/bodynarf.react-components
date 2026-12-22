/* eslint-disable custom/functional-component-definition */ // Rule disabled: Generic component required
import { type KeyboardEvent, type ReactElement, useCallback } from "react";

import { getClassName, isNotNullOrEmpty } from "@bodynarf/utils";

import { ElementColor, ElementSize } from "@bbr/types";
import { getTabStopIndex, useElementRef, useKeyboardNavigation } from "@bbr/hooks";
import { getElementColorClassName, getSizeClassName, mapDataAttributes } from "@bbr/utils";
import Icon from "@bbr/components/icon";

import "../../../styles/tokens.scss";
import "./style.scss";

import { type SegmentedControlProps, type SegmentedOption } from "../types";

/** Selector of a segment: the element the roving tabindex lives on */
const SEGMENT_SELECTOR = ".bbr-segmented-control__btn";

/**
 * Pill-style option selector — a compact alternative to radio buttons or tabs.
 * The segments form a single Tab stop: the arrows move the focus and select the focused segment.
 * `T` is the type of the option values: it is taken from `options` and `value`, and `onChange` receives it
 */
const SegmentedControl = <T extends string = string>({
    options,
    value,
    onChange,
    // eslint-disable-next-line @typescript-eslint/no-deprecated -- a deprecated prop stays supported until it is removed
    color = ElementColor.Primary,
    style,
    size = ElementSize.Normal,
    fullWidth = false,
    disabled = false,
    ariaLabel,

    className,
    title,
    data
}: SegmentedControlProps<T>): ReactElement => {
    const containerRef = useElementRef<HTMLDivElement>();

    // The focus reaches a segment only by the arrows, so the focused segment is selected at once
    const selectFocusedSegment = useCallback(
        (_: HTMLElement, index: number) => {
            const option = options[index];

            if (option !== undefined && option.value !== value) {
                onChange(option.value);
            }
        },
        [options, value, onChange]
    );

    const { handleKeyDown: handleHorizontalKeys } = useKeyboardNavigation({
        containerRef,
        itemSelector: SEGMENT_SELECTOR,
        orientation: "horizontal",
        onFocusItem: selectFocusedSegment
    });

    const { handleKeyDown: handleVerticalKeys } = useKeyboardNavigation({
        containerRef,
        itemSelector: SEGMENT_SELECTOR,
        orientation: "vertical",
        onFocusItem: selectFocusedSegment
    });

    const handleKeyDown = useCallback(
        (event: KeyboardEvent<HTMLDivElement>) => {
            // Both axes act the same: a vertical arrow is not the main axis of the horizontal navigation
            if (event.key === "ArrowUp" || event.key === "ArrowDown") {
                handleVerticalKeys(event);
            } else {
                handleHorizontalKeys(event);
            }
        },
        [handleHorizontalKeys, handleVerticalKeys]
    );

    const tabStopIndex = getTabStopIndex(
        options.map((option) => ({
            disabled: disabled || option.disabled,
            selected: option.value === value
        }))
    );

    const dataAttributes = mapDataAttributes(data);

    const elClassName = getClassName([
        "bbr-segmented-control",
        // The classes with the old root `bbr-segmented` are kept for the styles of the application; they are removed in the next major version
        "bbr-segmented",
        "buttons",
        "has-addons",
        getSizeClassName(size, ElementSize.Normal),
        fullWidth ? "bbr-segmented-control--full bbr-segmented--full" : "",
        disabled ? "bbr-segmented-control--disabled bbr-segmented--disabled" : "",
        className
    ]);

    return (
        <div
            {...dataAttributes}

            title={title}
            role="radiogroup"
            ref={containerRef}
            aria-label={ariaLabel}
            className={elClassName}
            onKeyDown={handleKeyDown}
        >
            {options.map((option, index) => (
                <SegmentedControlOption
                    key={option.value}

                    size={size}
                    // eslint-disable-next-line @typescript-eslint/no-deprecated -- a deprecated prop stays supported until it is removed
                    color={color}
                    style={style}
                    index={index}
                    value={value}
                    option={option}
                    onChange={onChange}
                    disabled={disabled}
                    tabStopIndex={tabStopIndex}
                />
            ))}
        </div>
    );
};

export default SegmentedControl;

// TODO: an option with the icon alone is named by its `value`: a screen reader reads the technical value ("card"),
// not the words of the option. `SegmentedOption` needs a field for its own name (`title`).
// Left out by the decision of the owner and waits for the next release

/** Props for a single option within the segmented control */
type SegmentedControlOptionProps<T extends string> = Pick<SegmentedControlProps<T>, "value" | "onChange" | "size"> & {
    /** The option data for this segment */
    option: SegmentedOption<T>;

    /** Position of the segment, from `0` */
    index: number;

    /** Position of the segment that stays in the Tab order */
    tabStopIndex: number;

    /** Accent colour of the active segment
     * @deprecated [Will be removed in v1.18] Since v1.16 — use `style` prop instead.
     */
    color?: ElementColor;

    /** Whether the option is disabled */
    disabled?: boolean;

    /** Accent colour of the active segment; wins over `color` */
    style?: ElementColor;
};

/** A single option within the segmented control */
const SegmentedControlOption = <T extends string>({
    option,
    value,
    onChange,
    disabled,
    index,
    tabStopIndex,
    // eslint-disable-next-line @typescript-eslint/no-deprecated -- a deprecated prop stays supported until it is removed
    color = ElementColor.Primary,
    style,
    size = ElementSize.Normal
}: SegmentedControlOptionProps<T>): ReactElement => {
    const isActive = option.value === value;
    const isDisabled = disabled || option.disabled;

    const effectiveColor = style ?? color;

    const activeColorClass = effectiveColor === ElementColor.Default ? "is-dark" : getElementColorClassName(effectiveColor);

    const btnClassName = getClassName([
        "button",
        "bbr-segmented-control__btn",
        "bbr-segmented__btn",
        isActive ? `is-selected ${activeColorClass}` : "",
        getSizeClassName(size, ElementSize.Normal)
    ]);

    const iconContainerClassName = isNotNullOrEmpty(option.label) ? "icon" : undefined;

    return (
        <button
            key={option.value}

            role="radio"
            type="button"
            disabled={isDisabled}
            aria-checked={isActive}
            className={btnClassName}
            aria-label={option.label || option.value}
            tabIndex={index === tabStopIndex ? 0 : -1}
            onClick={isDisabled ? undefined : () => onChange(option.value)}
        >
            {option.icon ? (
                <span className={iconContainerClassName}>
                    <Icon size={size} name={option.icon} />
                </span>
            ) : null}
            <span>{option.label}</span>
        </button>
    );
};
