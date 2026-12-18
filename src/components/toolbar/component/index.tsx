import { type CSSProperties, type FC, type FocusEvent, type KeyboardEvent, useCallback, useState } from "react";

import { getClassName, isNotNullish, isNullish } from "@bodynarf/utils";

import { getSizeClassName, getSizeValue, mapDataAttributes } from "@bbr/utils";
import { useElementRef, useIsomorphicLayoutEffect, useKeyboardNavigation } from "@bbr/hooks";

import "../../../styles/tokens.scss";
import "./style.scss";

import type { ToolbarOrientation, ToolbarProps } from "../types";

/** Elements that can take the focus */
const FOCUSABLE = [
    "a[href]",
    "area[href]",
    "button",
    "input:not([type='hidden'])",
    "select",
    "textarea",
    "iframe",
    "audio[controls]",
    "video[controls]",
    "[contenteditable]:not([contenteditable='false'])",
    "[tabindex]"
].join(", ");

/** The popups the controls of the toolbar open: a menu, a list of suggestions, a dialog */
const POPUPS = [".bbr-popover__panel", ".dropdown-menu", "[role='menu']", "[role='listbox']", "[role='dialog']", "[role='tooltip']"];

/** The same popups as a selector to look up from the focused element */
const POPUP_SELECTOR = POPUPS.join(", ");

/** Not the controls of the toolbar: the popups, their content and the elements hidden from the user */
const NOT_A_CONTROL = ["[hidden]", "[aria-hidden='true']", ...POPUPS, ...POPUPS.map((selector) => `${selector} *`)].join(", ");

/**
 * The controls of the toolbar: every element that can take the focus, the buttons of a group
 * inside the toolbar included. The selector is given to `closest()` as is, so there is no `:scope`
 * in it — there it would mean the element the search starts from
 */
const ITEM_SELECTOR = `:is(${FOCUSABLE}):not(${NOT_A_CONTROL})`;

/** `input` types that are not text fields */
const NOT_TEXT_FIELD_TYPES = ["button", "checkbox", "color", "file", "image", "radio", "range", "reset", "submit"];

/** Text fields: the arrows `Left` / `Right` move the caret there */
const isTextField = (element: HTMLElement): boolean =>
    element.matches("textarea, [contenteditable]:not([contenteditable='false'])") ||
    (element instanceof HTMLInputElement && !NOT_TEXT_FIELD_TYPES.includes(element.type));

/** Sliders: the arrows `Left` / `Right` change their value */
const SLIDERS = "input[type='range'], [role='slider']";

/** Spin buttons: the arrows `Up` / `Down` change their value, `Left` / `Right` move the caret */
const SPIN_BUTTONS = "[role='spinbutton'], input[type='number']";

/** Multiline text fields: the arrows `Up` / `Down` move the caret there */
const MULTILINE_TEXT_FIELDS = "textarea, [contenteditable]:not([contenteditable='false'])";

/** A control that uses the arrow keys itself: a text field, a slider, a spin button or a `select` */
const usesArrowKeys = (element: HTMLElement): boolean =>
    isTextField(element) || element instanceof HTMLSelectElement || element.matches(`${SLIDERS}, ${SPIN_BUTTONS}`);

/**
 * Whether the focused control keeps the key to itself: the toolbar does not move the focus then.
 * Each pair of the arrows belongs to the control that uses it — the caret of a text field, the
 * value of a slider, of a `select` or of a spin button — and so do `Home` and `End`.
 * The other pair moves the focus away from such a control; a multiline text field and a number
 * input keep both
 */
const keepsKey = (element: HTMLElement, key: string): boolean => {
    if (!usesArrowKeys(element)) {
        return false;
    }

    switch (key) {
        case "Home":
        case "End":
            return true;
        case "ArrowLeft":
        case "ArrowRight":
            return isTextField(element) || element.matches(SLIDERS);
        case "ArrowUp":
        case "ArrowDown":
            return element instanceof HTMLSelectElement || element.matches(`${MULTILINE_TEXT_FIELDS}, ${SPIN_BUTTONS}`);
        default:
            return false;
    }
};

/** The arrows across the main axis of the toolbar: they move the focus to the previous and the next control too */
const CROSS_AXIS_KEYS: Readonly<Record<ToolbarOrientation, ReadonlyArray<string>>> = {
    horizontal: ["ArrowUp", "ArrowDown"],
    vertical: ["ArrowLeft", "ArrowRight"]
};

/**
 * A disabled control is skipped by the arrows and never becomes the Tab stop:
 * the `disabled` attribute, a disabled `<fieldset>` or `aria-disabled`
 */
const isItemDisabled = (item: HTMLElement): boolean => item.matches(":disabled") || item.getAttribute("aria-disabled") === "true";

/**
 * The control that stays in the Tab order: the one the focus was on last. Without such a one it is
 * the control the children have made the Tab stop themselves (the selected button of a group), or
 * the first enabled one
 */
const getTabStopItem = (enabledItems: ReadonlyArray<HTMLElement>, activeItem: HTMLElement | undefined): HTMLElement | undefined => {
    if (isNotNullish(activeItem) && enabledItems.includes(activeItem)) {
        return activeItem;
    }

    return enabledItems.find((item) => item.tabIndex === 0) ?? enabledItems[0];
};

/**
 * Toolbar component.
 * Lays out heterogeneous controls in a row (or a column) with a gap between them.
 *
 * The toolbar is one stop in the Tab order, as the WAI-ARIA toolbar pattern says: `Tab` lands on
 * the control the focus was on last (on the first enabled one at first) and leaves the toolbar
 * from it. The arrow keys along the main axis (`Left` / `Right` in a row, `Up` / `Down` in a
 * column), `Home` and `End` move the focus between the enabled controls; past the last one the
 * focus returns to the first. The arrows across the main axis move it the same way.
 * A group with the arrow keys of its own inside the toolbar (a `ToggleButtonGroup`) keeps them:
 * the focus moves inside it, and at its edge it goes on to the next control.
 * Each pair of the arrows belongs to the control that uses it: a text field and a slider keep
 * `Left` / `Right` (the caret, the value), a `select` and a spin button keep `Up` / `Down` —
 * `Home` and `End` stay theirs too. The other pair moves the focus away from such a control;
 * a multiline text field and a number input keep both of them, the focus leaves them with `Tab`.
 * The arrow keys pressed with `Ctrl`, `Alt` or `Meta` are not touched.
 * The `tabIndex` of the controls is set by the toolbar
 */
const Toolbar: FC<ToolbarProps> = ({
    children,

    orientation = "horizontal",
    variant = "default",
    withBorder = false,
    size,
    align,
    gap,
    justify,
    ariaLabel,

    className,
    title,
    data
}) => {
    const containerRef = useElementRef<HTMLDivElement>();

    const [activeItem, setActiveItem] = useState<HTMLElement | undefined>(undefined);

    const { handleKeyDown } = useKeyboardNavigation({
        containerRef,
        itemSelector: ITEM_SELECTOR,
        orientation,
        loop: true,
        isItemDisabled,
        onFocusItem: setActiveItem
    });

    // The same navigation for the arrows across the main axis: they work as if the toolbar had
    // the other orientation
    const { handleKeyDown: handleCrossAxisKeyDown } = useKeyboardNavigation({
        containerRef,
        itemSelector: ITEM_SELECTOR,
        orientation: orientation === "horizontal" ? "vertical" : "horizontal",
        loop: true,
        isItemDisabled,
        onFocusItem: setActiveItem
    });

    const onKeyDown = useCallback(
        (event: KeyboardEvent<HTMLDivElement>) => {
            const target = event.target;

            if (!(target instanceof HTMLElement)) {
                return;
            }

            // The combinations with Ctrl, Alt and Meta belong to the browser
            if (event.ctrlKey || event.metaKey || event.altKey) {
                return;
            }

            // A popup opened from a control (a menu, a list of suggestions) has the focus: it manages it itself
            if (isNotNullish(target.closest(POPUP_SELECTOR))) {
                return;
            }

            // The control uses this pair of the arrows itself: the caret of a text field, the value of a slider
            if (keepsKey(target, event.key)) {
                return;
            }

            if (event.defaultPrevented) {
                // Another control of the toolbar has handled the key: it has moved the focus (a group
                // of buttons) or works with the key keeping the focus (a text field: the time of a
                // `TimePicker`, a suggestion of an `AutoComplete`) — nothing to add there.
                // A group that has stopped at its edge swallows the key and keeps the focus where
                // it is: there the focus goes on, to the next control
                if (document.activeElement !== target || isTextField(target)) {
                    return;
                }
            }

            if (CROSS_AXIS_KEYS[orientation].includes(event.key)) {
                handleCrossAxisKeyDown(event);
            } else {
                handleKeyDown(event);
            }
        },
        [orientation, handleKeyDown, handleCrossAxisKeyDown]
    );

    // A click, a Tab move or the arrows of a group inside the toolbar make the focused control the Tab stop
    const onFocus = useCallback((event: FocusEvent<HTMLDivElement>) => {
        const target = event.target;

        if (target instanceof HTMLElement && event.currentTarget.contains(target) && target.matches(ITEM_SELECTOR)) {
            setActiveItem(target);
        }
    }, []);

    // One stop in the Tab order: the active control gets `tabIndex={0}`, the rest — `-1`.
    // The attributes are written to the DOM after every render: the controls are arbitrary elements,
    // and a child can have re-set the `tabIndex` of its own (the selected button of a group)
    useIsomorphicLayoutEffect(() => {
        const container = containerRef.current;

        if (isNullish(container)) {
            return;
        }

        const items = Array.from(container.querySelectorAll<HTMLElement>(ITEM_SELECTOR));
        const tabStopItem = getTabStopItem(
            items.filter((item) => !isItemDisabled(item)),
            activeItem
        );

        if (isNullish(tabStopItem)) {
            return;
        }

        for (const item of items) {
            const tabIndex = item === tabStopItem ? 0 : -1;

            if (item.tabIndex !== tabIndex) {
                item.tabIndex = tabIndex;
            }
        }
    });

    const elClassName = getClassName([
        "bbr-toolbar",
        `bbr-toolbar--${orientation}`,
        variant === "boxed" ? "bbr-toolbar--boxed" : "",
        withBorder ? "bbr-toolbar--with-border" : "",
        getSizeClassName(size),
        className
    ]);

    const elStyle = {
        "--bbr-toolbar-align": align,
        "--bbr-toolbar-gap": getSizeValue(gap),
        "--bbr-toolbar-justify": justify
    } as CSSProperties;

    const dataAttributes = mapDataAttributes(data);

    return (
        <div
            {...dataAttributes}

            title={title}
            role="toolbar"
            style={elStyle}
            onFocus={onFocus}
            ref={containerRef}
            onKeyDown={onKeyDown}
            aria-label={ariaLabel}
            className={elClassName}
            aria-orientation={orientation}
        >
            {children}
        </div>
    );
};

export default Toolbar;
