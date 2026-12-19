import { isNotNullish } from "@bodynarf/utils";

import type { ToggleButtonGroupMultipleProps, ToggleButtonGroupProps, ToggleButtonGroupSingleProps } from "./types";

/** Normalize the incoming `value` / `defaultValue` into a list of selected values */
export const normalizeValue = (value?: string | string[]): string[] => {
    if (isNotNullish(value) && value !== "") {
        return Array.isArray(value) ? value : [value];
    }

    return [];
};

/** Whether the props belong to the `single` mode */
export const isSingleModeProps = (props: ToggleButtonGroupProps): props is ToggleButtonGroupSingleProps => props.mode === "single";

/** Whether the props belong to the `multiple` mode */
export const isMultipleModeProps = (props: ToggleButtonGroupProps): props is ToggleButtonGroupMultipleProps => props.mode === "multiple";

/**
 * Next selection of the `single` mode: the value of the item, an empty string when it is deselected.
 * `undefined` when nothing changes: a repeated click on the selected button of a group that is not
 * `deselectable`, or a move of the focus onto the already selected button
 */
export const toggleSingleValue = (
    itemValue: string,
    nextItemActive: boolean,
    selectedValues: ReadonlyArray<string>,
    deselectable: boolean
): string | undefined => {
    if (!nextItemActive) {
        return deselectable ? "" : undefined;
    }

    return selectedValues.includes(itemValue) ? undefined : itemValue;
};

/** Next selection of the `multiple` mode: the item is added or removed, the order of the rest is kept */
export const toggleMultipleValue = (itemValue: string, nextItemActive: boolean, selectedValues: ReadonlyArray<string>): string[] => {
    const isSelected = selectedValues.includes(itemValue);

    if (nextItemActive && !isSelected) {
        return [...selectedValues, itemValue];
    }

    if (!nextItemActive && isSelected) {
        return selectedValues.filter((value) => value !== itemValue);
    }

    return [...selectedValues];
};

/**
 * Reports the new selection to `onChange` of the `single` mode.
 * Takes the props of that mode only: the type of the handler depends on `mode`
 */
export const reportSingleChange = (props: ToggleButtonGroupSingleProps, value: string): void => props.onChange?.(value);

/** Reports the new selection to `onChange` of the `multiple` mode */
export const reportMultipleChange = (props: ToggleButtonGroupMultipleProps, value: string[]): void => props.onChange?.(value);
