import { useId } from "react";

import { isNullish } from "@bodynarf/utils";

/**
 * Identifier of an element that stays the same between renders and is unique on the page.
 * Replaces `generateGuid()` in the default value of a prop: that one is new on every render,
 * which breaks label binding, autofill and hydration
 *
 * @param id - Identifier given from outside; when omitted, a generated one is used
 * @returns The given identifier or the generated one
 */
export const useStableId = (id?: string): string => {
    const generatedId = useId();

    // The generated identifier has punctuation that needs escaping in selectors
    return isNullish(id) || id === ""
        ? `bbr-${generatedId.replace(/[^a-zA-Z0-9]/g, "")}`
        : id;
};
