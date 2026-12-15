import { FC, MouseEvent, useCallback } from "react";

import Icon from "@bbr/components/icon";

import { ComplexTableAction } from "@bbr/components/complexTable/types";

/** {@link ComplexTableRowAction} component props */
type ComplexTableRowActionProps = {
    /** Table item identifier */
    itemId: string;

    /** Action configuration */
    action: ComplexTableAction;
};

/** Table row action button */
const ComplexTableRowAction: FC<ComplexTableRowActionProps> = ({ itemId, action }) => {
    const { onClick, title, ariaLabel, ...iconProps } = action;

    const handleClick = useCallback(
        (event: MouseEvent<HTMLButtonElement>) => {
            // The action is not a row click
            event.stopPropagation();

            onClick(itemId);
        },
        [onClick, itemId],
    );

    return (
        <button
            type="button"
            title={title}
            onClick={handleClick}
            aria-label={ariaLabel ?? title}
            className="bbr-complex-table__row-action"
        >
            <Icon {...iconProps} />
        </button>
    );
};

export default ComplexTableRowAction;
