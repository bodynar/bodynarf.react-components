import {
    Children,
    cloneElement,
    forwardRef,
    type ForwardRefExoticComponent,
    isValidElement,
    type RefAttributes,
    useCallback,
    useMemo
} from "react";

import { getClassName, isNotNullish } from "@bodynarf/utils";

import { mapDataAttributes, warnInDevelopment } from "@bbr/utils";
import CheckBox from "@bbr/components/primitives/checkbox";

import type { TableProps } from "../types";
import "../../../styles/tokens.scss";
import "./style.scss";

import TableHeader from "../components/heading";

// The type of the constant is written out on purpose: without it the declaration of the package expands the props and loses their JSDoc
/**
 * Tiny table component
 */
const Table: ForwardRefExoticComponent<TableProps & RefAttributes<HTMLTableElement>> = forwardRef<HTMLTableElement, TableProps>(
    (
        {
            headings,

            hasBorder = false,
            hoverable = false,
            narrow = false,
            fullWidth = false,
            zebra = false,
            headerBorderless = false,
            hasStickyHeader = false,
            headerWithBorder = false,

            currentSortColumn,
            onHeaderClick,
            children,

            selectable = false,
            selectedRows = [],
            onSelectedRowsChange,
            headerCheckBoxConfig,
            rowCheckBoxConfig,

            className,
            title,
            data
        },
        ref
    ) => {
        const elClassName = getClassName([
            "bbr-table",
            "table",
            className,
            hasBorder ? "is-bordered" : "",
            hoverable ? "is-hoverable" : "",
            narrow ? "is-narrow" : "",
            fullWidth ? "is-fullwidth" : "",
            zebra ? "is-striped" : "",
            hasStickyHeader ? "has-sticky-header" : "",
            headerWithBorder ? "has-borderless-header has-shadow-bordered-header" : "",
            headerBorderless ? "has-borderless-header" : ""
        ]);

        const dataAttributes = mapDataAttributes(data);

        const rowKeys = useMemo(
            () =>
                !selectable
                    ? []
                    : (Children.map(children, (child) => {
                          if (!isValidElement(child)) {
                              return null;
                          }
                          if (child.key === null) {
                              warnInDevelopment("[Table] A selectable row is missing a `key` prop and will be excluded from selection.");

                              return null;
                          }

                          return String(child.key);
                      })?.filter((key): key is string => key !== null) ?? []),
            [children, selectable]
        );

        const selectedSet = useMemo(() => new Set(selectedRows), [selectedRows]);
        const selectedCurrentRowKeys = useMemo(() => rowKeys.filter((key) => selectedSet.has(key)), [rowKeys, selectedSet]);

        const allSelected = useMemo(
            () => selectable && rowKeys.length > 0 && selectedCurrentRowKeys.length === rowKeys.length,
            [selectable, rowKeys, selectedCurrentRowKeys]
        );

        const onSelectAllChange = useCallback(() => {
            if (!onSelectedRowsChange) {
                return;
            }

            if (allSelected) {
                const currentKeys = new Set(rowKeys);

                onSelectedRowsChange(selectedRows.filter((key) => !currentKeys.has(key)));
            } else {
                onSelectedRowsChange([...selectedRows, ...rowKeys.filter((key) => !selectedSet.has(key))]);
            }
        }, [allSelected, rowKeys, selectedRows, selectedSet, onSelectedRowsChange]);

        const onRowSelectChange = useCallback(
            (key: string) => {
                if (!onSelectedRowsChange) {
                    return;
                }

                if (selectedSet.has(key)) {
                    onSelectedRowsChange(selectedRows.filter((k) => k !== key));
                } else {
                    onSelectedRowsChange([...selectedRows, key]);
                }
            },
            [selectedRows, selectedSet, onSelectedRowsChange]
        );

        const stopPropagation = useCallback((e: React.MouseEvent) => {
            const closestField = (e.target as HTMLElement).closest(".bbr-table__select-cell .bbr-field");

            if (isNotNullish(closestField)) {
                e.stopPropagation();
            }
        }, []);

        const someSelected = selectable && selectedCurrentRowKeys.length > 0 && !allSelected;

        return (
            <table
                {...dataAttributes}

                ref={ref}
                title={title}
                className={elClassName}
            >
                <thead>
                    <tr>
                        {selectable ? (
                            <th className="bbr-table__select-cell">
                                <CheckBox
                                    {...headerCheckBoxConfig}

                                    checked={allSelected}
                                    indeterminate={someSelected}
                                    onValueChange={onSelectAllChange}
                                />
                            </th>
                        ) : null}
                        {headings.map((heading, i) => (
                            <TableHeader
                                key={heading.name ?? i}

                                item={heading}
                                onClick={onHeaderClick}
                                sortColumn={currentSortColumn}
                            />
                        ))}
                    </tr>
                </thead>

                <tbody>
                    {selectable
                        ? Children.map(children, (child) => {
                              if (!isValidElement(child)) {
                                  return child;
                              }

                              if (child.key === null) {
                                  return child;
                              }

                              const key = String(child.key);

                              const selectionCell = (
                                  <td onClick={stopPropagation} className="bbr-table__select-cell">
                                      <CheckBox
                                          {...rowCheckBoxConfig}

                                          checked={selectedSet.has(key)}
                                          onValueChange={() => onRowSelectChange(key)}
                                      />
                                  </td>
                              );

                              return cloneElement(child, {
                                  selectionCell,
                                  selected: selectedSet.has(key)
                              } as Record<string, unknown>);
                          })
                        : children}
                </tbody>
            </table>
        );
    }
);

Table.displayName = "Table";

export default Table;
