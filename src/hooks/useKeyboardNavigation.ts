import { type KeyboardEvent, useCallback } from "react";

import { isNullish } from "@bodynarf/utils";

import { handlesKeysByItself } from "@bbr/utils";

import type { ElementRef } from "./useElementRef";

/** Direction of the main axis along which the arrow keys move the focus */
export type KeyboardNavigationOrientation =
    /** ArrowDown / ArrowUp move along the axis, ArrowRight / ArrowLeft — to the next group */
    | "vertical"
    /** ArrowRight / ArrowLeft move along the axis, ArrowDown / ArrowUp — to the next group */
    | "horizontal";

/** Params of {@link useKeyboardNavigation} */
export type UseKeyboardNavigationParams = {
    /** Ref of the container holding the items */
    containerRef: ElementRef<HTMLElement>;

    /** CSS selector of the items inside the container */
    itemSelector: string;

    /**
     * CSS selector of the item groups — the rows or the columns of a grid.
     * The main axis arrows move inside the current group, the cross axis arrows — to the neighbouring group.
     * Without it all the items form a single group
     */
    groupSelector?: string;

    /**
     * Direction of the main axis
     * @default "horizontal"
     */
    orientation?: KeyboardNavigationOrientation;

    /**
     * Whether the main axis arrows wrap around the edges of the current group: past its last item
     * the focus lands on the first one. Without it the focus stops at the edge
     * @default false
     */
    loop?: boolean;

    /**
     * Check that the arrows skip the item, a disabled one.
     * By default an item is skipped when it has the `disabled` attribute or `aria-disabled="true"`
     */
    isItemDisabled?: (element: HTMLElement, index: number) => boolean;

    /**
     * Called when the arrows, Home or End land the focus on an item.
     * Receives the element and its index in the DOM order.
     * A click or a Tab move does not call it
     */
    onFocusItem?: (element: HTMLElement, index: number) => void;
};

/** Result of {@link useKeyboardNavigation} */
export type UseKeyboardNavigationResult = {
    /** `onKeyDown` handler of the container */
    handleKeyDown: (event: KeyboardEvent<HTMLElement>) => void;
};

/** Keys that move the focus */
type NavigationKey = "next" | "previous" | "crossNext" | "crossPrevious" | "start" | "end";

const defaultIsItemDisabled = (element: HTMLElement): boolean =>
    element.hasAttribute("disabled") || element.getAttribute("aria-disabled") === "true";

const resolveNavigationKey = (key: string, orientation: KeyboardNavigationOrientation): NavigationKey | undefined => {
    switch (key) {
        case "ArrowRight":
            return orientation === "horizontal" ? "next" : "crossNext";
        case "ArrowLeft":
            return orientation === "horizontal" ? "previous" : "crossPrevious";
        case "ArrowDown":
            return orientation === "vertical" ? "next" : "crossNext";
        case "ArrowUp":
            return orientation === "vertical" ? "previous" : "crossPrevious";
        case "Home":
            return "start";
        case "End":
            return "end";
        default:
            return undefined;
    }
};

const getGroups = (container: HTMLElement, itemSelector: string, groupSelector: string | undefined): Array<Array<HTMLElement>> => {
    if (isNullish(groupSelector)) {
        return [Array.from(container.querySelectorAll<HTMLElement>(itemSelector))];
    }

    return Array.from(container.querySelectorAll<HTMLElement>(groupSelector)).map((group) =>
        Array.from(group.querySelectorAll<HTMLElement>(itemSelector))
    );
};

const wrapIndex = (index: number, length: number): number => (index + length) % length;

/**
 * Index of the next enabled item from `from` in the `step` direction, or `-1` when there is none.
 * With `loop` the search goes past the edge and stops before the starting item
 */
const findNextEnabledIndex = (
    items: ReadonlyArray<HTMLElement>,
    from: number,
    step: 1 | -1,
    loop: boolean,
    isItemDisabled: (element: HTMLElement, index: number) => boolean
): number => {
    let index = from + step;

    if (index < 0 || index >= items.length) {
        if (!loop) {
            return -1;
        }

        index = wrapIndex(index, items.length);
    }

    for (let visited = 0; visited < items.length; visited++) {
        // `index` stays inside the list: it is wrapped above and below
        if (!isItemDisabled(items[index]!, index)) {
            return index;
        }

        index += step;

        if (index < 0 || index >= items.length) {
            if (!loop) {
                return -1;
            }

            index = wrapIndex(index, items.length);
        }
    }

    return -1;
};

/** Index of the enabled item nearest to the `preferred` one, looking from it in both directions */
const findClosestEnabledIndex = (
    items: ReadonlyArray<HTMLElement>,
    preferred: number,
    isItemDisabled: (element: HTMLElement, index: number) => boolean
): number => {
    const start = Math.min(Math.max(preferred, 0), items.length - 1);

    for (let distance = 0; distance < items.length; distance++) {
        const forward = start + distance;
        const backward = start - distance;
        const forwardItem = items[forward];
        const backwardItem = items[backward];

        if (!isNullish(forwardItem) && !isItemDisabled(forwardItem, forward)) {
            return forward;
        }

        if (!isNullish(backwardItem) && !isItemDisabled(backwardItem, backward)) {
            return backward;
        }
    }

    return -1;
};

/** Item the focus lands on: its group and its place in the group */
type NavigationTarget = {
    groupIndex: number;
    itemIndex: number;
};

/**
 * Item the focus moves to from the item at `itemIndex` of the `groupIndex` group.
 * `undefined` when the key has nowhere to go: the edge is reached or every candidate is disabled
 */
const resolveNavigationTarget = (
    groups: ReadonlyArray<ReadonlyArray<HTMLElement>>,
    groupIndex: number,
    itemIndex: number,
    navigationKey: NavigationKey,
    loop: boolean,
    isItemDisabled: (element: HTMLElement, index: number) => boolean
): NavigationTarget | undefined => {
    const items = groups[groupIndex];

    if (isNullish(items)) {
        return undefined;
    }

    const crossStep = navigationKey === "crossNext" ? 1 : navigationKey === "crossPrevious" ? -1 : 0;

    // The cross axis arrows move to the same place of the neighbouring group
    if (crossStep !== 0) {
        const nextGroupIndex = groupIndex + crossStep;
        const nextItems = groups[nextGroupIndex];

        // The edge of the groups is reached
        if (isNullish(nextItems)) {
            return undefined;
        }

        const nextItemIndex = findClosestEnabledIndex(nextItems, itemIndex, isItemDisabled);

        return nextItemIndex === -1 ? undefined : { groupIndex: nextGroupIndex, itemIndex: nextItemIndex };
    }

    let nextItemIndex: number;

    switch (navigationKey) {
        case "next":
            nextItemIndex = findNextEnabledIndex(items, itemIndex, 1, loop, isItemDisabled);
            break;
        case "previous":
            nextItemIndex = findNextEnabledIndex(items, itemIndex, -1, loop, isItemDisabled);
            break;
        case "start":
            nextItemIndex = findClosestEnabledIndex(items, 0, isItemDisabled);
            break;
        default:
            nextItemIndex = findClosestEnabledIndex(items, items.length - 1, isItemDisabled);
    }

    return nextItemIndex === -1 ? undefined : { groupIndex, itemIndex: nextItemIndex };
};

/**
 * Index of the item that stays in the Tab order: the first enabled selected one or, when there is none,
 * the first enabled one. `-1` when every item is disabled.
 * Give this item `tabIndex={0}`, the rest — `tabIndex={-1}`
 */
export const getTabStopIndex = (items: ReadonlyArray<{ disabled?: boolean; selected?: boolean }>): number => {
    const enabledIndexes = items.map((item, index) => (item.disabled ? -1 : index)).filter((index) => index !== -1);

    return enabledIndexes.find((index) => items[index]?.selected) ?? enabledIndexes[0] ?? -1;
};

/**
 * Roving tabindex by the WAI-ARIA pattern: the arrow keys, Home and End move the focus
 * between the items of the container, disabled items are skipped.
 * A key already handled by another handler, a key with Ctrl, Alt or Command, and a key pressed on
 * a text field or another control inside an item that handles it by itself
 * ({@link handlesKeysByItself}) are left alone.
 * Which item stays in the Tab order is decided by the component: see {@link getTabStopIndex}
 *
 * @param params - Container, items and handlers
 * @returns `onKeyDown` handler for the container
 */
export const useKeyboardNavigation = ({
    containerRef,
    itemSelector,
    groupSelector,
    orientation = "horizontal",
    loop = false,
    isItemDisabled = defaultIsItemDisabled,
    onFocusItem
}: UseKeyboardNavigationParams): UseKeyboardNavigationResult => {
    const handleKeyDown = useCallback(
        (event: KeyboardEvent<HTMLElement>) => {
            const container = containerRef.current;

            if (isNullish(container) || !(event.target instanceof Element)) {
                return;
            }

            const currentItem = event.target.closest<HTMLElement>(itemSelector);

            if (isNullish(currentItem) || !container.contains(currentItem)) {
                return;
            }

            const navigationKey = resolveNavigationKey(event.key, orientation);

            if (isNullish(navigationKey)) {
                return;
            }

            // The key is handled by another handler, belongs to a browser shortcut or to the focused
            // control inside the item: a text field keeps its caret where it is
            if (event.defaultPrevented || event.ctrlKey || event.altKey || event.metaKey || handlesKeysByItself(event.target)) {
                return;
            }

            const groups = getGroups(container, itemSelector, groupSelector);
            const currentGroup = groups.find((group) => group.includes(currentItem));

            if (isNullish(currentGroup)) {
                return;
            }

            const target = resolveNavigationTarget(
                groups,
                groups.indexOf(currentGroup),
                currentGroup.indexOf(currentItem),
                navigationKey,
                loop,
                isItemDisabled
            );

            if (isNullish(target)) {
                return;
            }

            const nextItem = groups[target.groupIndex]?.[target.itemIndex];

            if (isNullish(nextItem)) {
                return;
            }

            const flatIndex = groups.slice(0, target.groupIndex).reduce((sum, group) => sum + group.length, 0) + target.itemIndex;

            event.preventDefault();

            nextItem.focus();

            onFocusItem?.(nextItem, flatIndex);
        },
        [containerRef, itemSelector, groupSelector, orientation, loop, isItemDisabled, onFocusItem]
    );

    return { handleKeyDown };
};
