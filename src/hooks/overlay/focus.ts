import { isNullish } from "@bodynarf/utils";

const tabbableSelector = [
    "a[href]",
    "area[href]",
    'input:not([type="hidden"]):not([disabled])',
    "select:not([disabled])",
    "textarea:not([disabled])",
    "button:not([disabled])",
    "iframe",
    "audio[controls]",
    "video[controls]",
    '[contenteditable]:not([contenteditable="false"])',
    '[tabindex]:not([tabindex="-1"])'
].join(", ");

const isDisplayed = (element: HTMLElement): boolean => {
    for (let current: HTMLElement | null = element; !isNullish(current); current = current.parentElement) {
        if (current.hidden || getComputedStyle(current).display === "none") {
            return false;
        }
    }

    return true;
};

const isTabStop = (element: HTMLElement): boolean =>
    element.tabIndex >= 0 &&
    !element.matches(":disabled, input[type=hidden]") &&
    isNullish(element.closest("[inert]")) &&
    getComputedStyle(element).visibility !== "hidden" &&
    isDisplayed(element);

/** Collect eligible controls in DOM order, with one Tab stop per named radio group and form. */
export const getTabbableElements = (root: HTMLElement): Array<HTMLElement> => {
    const groups = new Map<HTMLFormElement | null, Map<string, HTMLInputElement>>();
    const candidates = Array.from(root.querySelectorAll<HTMLElement>(tabbableSelector)).filter(isTabStop);

    for (const element of candidates) {
        if (element instanceof HTMLInputElement && element.type === "radio" && element.name !== "") {
            const form = groups.get(element.form) ?? new Map<string, HTMLInputElement>();

            if (element.checked || !form.has(element.name)) {
                form.set(element.name, element);
            }

            groups.set(element.form, form);
        }
    }

    return candidates.filter(
        (element) =>
            !(element instanceof HTMLInputElement) ||
            element.type !== "radio" ||
            element.name === "" ||
            groups.get(element.form)?.get(element.name) === element
    );
};

/** Move the focus to the element; an element without `tabIndex` cannot take it */
export const focusElement = (element: HTMLElement | null | undefined, preventScroll = false): void => {
    element?.focus({ preventScroll });
};

/** Params of {@link getTabNeighbour} */
export type TabNeighbourParams = {
    /** The element the Tab key moves the focus to with Shift, not the next one */
    backwards?: boolean;

    /** Skip this element with everything inside it */
    exclude?: HTMLElement | null;
};

/**
 * Element the Tab key moves the focus to from `element`: the next one in the DOM order inside the `root`,
 * or the previous one with `backwards`. Elements inside `element` are skipped.
 * Past the last element the round starts from the first one, and from the last one backwards
 */
export const getTabNeighbour = (
    element: HTMLElement,
    root: HTMLElement = document.body,
    { backwards = false, exclude }: TabNeighbourParams = {}
): HTMLElement | undefined => {
    const tabbableElements = getTabbableElements(root).filter(
        (item) => !element.contains(item) && (isNullish(exclude) || (item !== exclude && !exclude.contains(item)))
    );

    const positionOf = (item: HTMLElement): number => element.compareDocumentPosition(item);

    const nextElements = tabbableElements.filter((item) => (positionOf(item) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0);
    const previousElements = tabbableElements.filter((item) => (positionOf(item) & Node.DOCUMENT_POSITION_PRECEDING) !== 0);

    if (backwards) {
        return previousElements[previousElements.length - 1] ?? tabbableElements[tabbableElements.length - 1];
    }

    return nextElements[0] ?? tabbableElements[0];
};

/**
 * Whether the Tab key takes the focus outside the `root` from the focused element: it is on the last
 * element that takes the focus (the first one with Shift) or on an element that is not a Tab stop itself
 * with no such element next to it. False when the focus is outside the `root`
 */
export const isTabLeaving = (root: HTMLElement, event: { shiftKey: boolean }): boolean => {
    const activeElement = document.activeElement;

    if (!(activeElement instanceof HTMLElement) || !root.contains(activeElement)) {
        return false;
    }

    const tabbableElements = getTabbableElements(root);
    const activeIndex = tabbableElements.indexOf(activeElement);

    if (activeIndex !== -1) {
        return activeIndex === (event.shiftKey ? 0 : tabbableElements.length - 1);
    }

    // A container (with `tabIndex={-1}`) has an element that takes the focus next to it when one stands
    // inside it or after it forwards, before it backwards
    const neighbours = event.shiftKey ? Node.DOCUMENT_POSITION_PRECEDING : Node.DOCUMENT_POSITION_FOLLOWING;

    return !tabbableElements.some((element) => (activeElement.compareDocumentPosition(element) & neighbours) !== 0);
};
