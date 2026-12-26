import { type HTMLAttributes, type KeyboardEvent, type KeyboardEventHandler, version as reactVersion } from "react";

/**
 * Whether the list opened under the element does not fit the viewport and there is more room
 * above it.
 *
 * The list must be shown when called: a hidden one has no height to measure. Without layout
 * (server rendering, a test environment) the height is 0 and the list opens downward
 *
 * @param element - The element the list is opened under (e.g. the dropdown container)
 * @param list - The list element
 * @returns `true` if the list should open upward
 */
export const shouldOpenUpward = (element: HTMLElement, list?: HTMLElement | null): boolean => {
    const rect = element.getBoundingClientRect();
    const spaceBelow = window.innerHeight - rect.bottom;
    const spaceAbove = rect.top;

    const listHeight = list?.offsetHeight ?? 0;

    return listHeight > 0 && spaceBelow < listHeight && spaceAbove > spaceBelow;
};

/** Params of {@link getClickableElementProps} */
export type ClickableElementParams = {
    /** Whether the element ignores the activation now: it leaves the Tab order and reports its state */
    disabled?: boolean;

    /** Own key down handler of the element: it runs before the activation */
    onKeyDown?: KeyboardEventHandler<HTMLElement>;
};

/**
 * Attributes that make a clickable element which is not a `<button>` operable from the keyboard
 * and announced as a button: `role="button"`, a place in the Tab order and activation by Enter
 * and Space.
 * A real `<button>` is the better choice wherever it fits
 *
 * @param params - Disability flag and the own key down handler
 * @returns Attributes to spread over the element
 */
export const getClickableElementProps = <TElement extends HTMLElement = HTMLElement>({
    disabled = false,
    onKeyDown
}: ClickableElementParams = {}): HTMLAttributes<TElement> => ({
    role: "button",
    tabIndex: disabled ? undefined : 0,
    "aria-disabled": disabled || undefined,
    onKeyDown: (event: KeyboardEvent<TElement>) => {
        onKeyDown?.(event);

        // The key belongs to a nested control: it activates itself
        if (disabled || event.defaultPrevented || event.target !== event.currentTarget) {
            return;
        }

        if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();

            event.currentTarget.click();
        }
    }
});

/**
 * CSS selector of the elements inside a clickable container (the header of an accordion or of a card)
 * that keep the click to themselves: links, controls, editable text and anything focused or made
 * a widget by its role. A click on such an element does not activate the container
 */
export const INTERACTIVE_CONTENT_SELECTOR = [
    "a[href]",
    "button",
    "input",
    "select",
    "textarea",
    "label",
    "summary",
    "[contenteditable]:not([contenteditable='false'])",
    "[tabindex]",
    "[role='button']",
    "[role='link']",
    "[role='checkbox']",
    "[role='radio']",
    "[role='switch']",
    "[role='tab']",
    "[role='menuitem']"
].join(", ");

// React 18 drops `inert={true}` as an unknown boolean attribute, React 19 warns about the string "true"
const inertValue: boolean | "true" = Number.parseInt(reactVersion, 10) >= 19 ? true : "true";

/**
 * Attributes that make a hidden element `inert`: it leaves the Tab order and the accessibility tree
 * while staying in the DOM
 *
 * @param inert - Whether the element is inert now
 * @returns Attributes to spread over the element
 */
export const getInertAttributes = (inert: boolean): Record<string, string | boolean> => (inert ? { inert: inertValue } : {});

/** `input` types that take no text and handle no keys: the keys pressed on them are free for the outer navigation */
const plainInputTypes: ReadonlyArray<string> = ["checkbox", "button", "submit", "reset", "image", "file", "hidden", "color"];

/** Roles of the widgets that move inside their own value or list by the arrow keys */
const selfNavigatingRoles: ReadonlyArray<string> = ["textbox", "searchbox", "combobox", "spinbutton", "slider"];

/**
 * Whether the element handles the keys pressed on it by itself, so the navigation around it must stand back:
 * a text field, a list, a group of radio buttons, a slider or a number input
 */
export const handlesKeysByItself = (target: EventTarget | null): boolean => {
    if (!(target instanceof HTMLElement)) {
        return false;
    }

    if (target instanceof HTMLTextAreaElement || target instanceof HTMLSelectElement || target.isContentEditable) {
        return true;
    }

    if (target instanceof HTMLInputElement) {
        return !plainInputTypes.includes(target.type);
    }

    const roles = target.getAttribute("role")?.split(/\s+/) ?? [];

    return roles.some((role) => selfNavigatingRoles.includes(role));
};
