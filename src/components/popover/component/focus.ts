import type { ReactElement } from "react";

import { isNotNullish, isNullish } from "@bodynarf/utils";

import { getTabbableElements } from "@bbr/hooks";

const focusableTags = ["button", "input", "select", "textarea"];

/** Whether a host element takes the keyboard focus by itself, by its tag and props */
export const isFocusableElement = (element: ReactElement): boolean => {
    if (typeof element.type !== "string") {
        return false;
    }

    const props = element.props as Record<string, unknown>;

    return (
        focusableTags.includes(element.type) ||
        (element.type === "a" && isNotNullish(props.href)) ||
        (isNotNullish(props.tabIndex) && props.tabIndex !== -1)
    );
};

/** Puts the focus on the element of the trigger that takes it: the one inside or the trigger itself */
export const focusTrigger = (trigger: HTMLElement | null): void => {
    if (isNullish(trigger)) {
        return;
    }

    (getTabbableElements(trigger)[0] ?? trigger).focus();
};
