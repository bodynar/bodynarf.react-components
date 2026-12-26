import { Children, Fragment, isValidElement, type ReactNode } from "react";

import type { AccordionHeaderProps } from "./types";

/**
 * Content of the `Accordion.Header` among the children of the panel.
 * Fragments are opened, so a header inside a condition or a nested fragment is found. Any other element is left
 * alone: the header of a nested Accordion is not taken
 */
export const findHeaderContent = (children: ReactNode, headerType: unknown): ReactNode | undefined => {
    let content: ReactNode | undefined;
    let isFound = false;

    Children.forEach(children, (child) => {
        if (isFound || !isValidElement<{ children?: ReactNode }>(child)) {
            return;
        }

        if (child.type === headerType) {
            content = (child.props as AccordionHeaderProps).children;
            isFound = true;

            return;
        }

        if (child.type === Fragment) {
            content = findHeaderContent(child.props.children, headerType);
            isFound = content !== undefined;
        }
    });

    return content;
};
