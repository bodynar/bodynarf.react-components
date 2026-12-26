import { useState } from "react";

import { isNotNullish } from "@bodynarf/utils";

/** Once the parent supplies a value, clearing it must never reveal an older local edit. */
export const useControlledMode = (value: unknown): boolean => {
    const [controlled, setControlled] = useState(() => isNotNullish(value));

    if (!controlled && isNotNullish(value)) {
        setControlled(true);
    }

    return controlled;
};
