import { FC, HTMLAttributes, useCallback } from "react";

import { getClassName, isNotNullish } from "@bodynarf/utils";

import { ComplexTableItem, ComplexTableItemProps } from "@bbr/components/complexTable/types";
import { getClickableElementProps } from "@bbr/utils";

import ComplexTableRowAction from "../rowAction";

/** Table item component */
const ComplexTableItemDefaultComponent: FC<ComplexTableItemProps<
    ComplexTableItem & Record<string, unknown>
>> = ({
    headings,
    item,
    selected = false,
    actions,
    rowActionsLabel,
    onRowClick,
    selectionCell,
}) => {
    const isRowClickable = isNotNullish(onRowClick);

    const rowClassName = getClassName([
        "bbr-complex-table__row",
        selected ? "is-selected" : undefined,
        isRowClickable ? "is-clickable" : undefined,
    ]);

    const handleRowClick = useCallback(
        () => onRowClick?.(item.id),
        [onRowClick, item.id],
    );

    // A row cannot be a `<button>`: the shared attributes make it operable from the keyboard,
    // while the row keeps announcing itself as a table row instead of a button
    const rowAttributes: HTMLAttributes<HTMLTableRowElement> = isRowClickable
        ? { ...getClickableElementProps<HTMLTableRowElement>(), role: "row" }
        : {};

    return (
        <tr
            {...rowAttributes}

            onClick={handleRowClick}
            className={rowClassName}
        >
            {selectionCell}
            {headings.map((heading, index) => (
                <td key={heading.name ?? index}>
                    {heading.name ? String(item[heading.name] ?? "") : ""}
                </td>
            ))}

            {isNotNullish(actions) && actions.length > 0 && (
                <td className="bbr-complex-table__actions-cell">
                    <div
                        role="group"
                        className="is-flex"
                        style={{ gap: "0.25rem" }}
                        aria-label={rowActionsLabel}
                    >
                        {actions.map(action => (
                            <ComplexTableRowAction
                                key={action.name}

                                action={action}
                                itemId={item.id}
                            />
                        ))}
                    </div>
                </td>
            )}
        </tr>
    );
};

export default ComplexTableItemDefaultComponent;
