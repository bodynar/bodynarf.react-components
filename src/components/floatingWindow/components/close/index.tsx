import type { FC } from "react";

import { isNullish } from "@bodynarf/utils";

import { mapDataAttributes } from "@bbr/utils";

import type { FloatingWindowCloseProps } from "../../types";
import { useFloatingWindowContext } from "../../component/context";

/** FloatingWindow.Close — the close button of the window, the Bulma `delete` by default */
const FloatingWindowClose: FC<FloatingWindowCloseProps> = ({
    className = "delete",

    title,
    data
}) => {
    const { closeLabel, onClose } = useFloatingWindowContext();

    if (isNullish(onClose)) {
        return null;
    }

    const dataAttributes = mapDataAttributes(data);

    return (
        <button
            {...dataAttributes}

            type="button"
            title={title}
            onClick={onClose}
            className={className}
            aria-label={closeLabel}
        />
    );
};

export default FloatingWindowClose;
