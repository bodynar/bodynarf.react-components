import { ComponentType, ForwardRefExoticComponent, ForwardRefRenderFunction, PropsWithoutRef, RefAttributes, forwardRef } from "react";

import { isNullish } from "@bodynarf/utils";

import { LabelConfiguration } from "@bbr/types";

/**
 * Creates a field component that renders `WithLabel` or `WithoutLabel` depending on whether
 * the `label` prop is set, and hands the `ref` over to the field element of either
 *
 * @param WithoutLabel - Component rendered when `label` is absent
 * @param WithLabel    - Component rendered when `label` is present
 * @param displayName  - Name of the field for React DevTools
 * @returns A single component with the props of the field and a `ref`
 */
export const createLabelRouter = <TProps extends { label?: LabelConfiguration }, TElement extends HTMLElement = HTMLElement>(
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    WithoutLabel: ComponentType<any>,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    WithLabel: ComponentType<any>,
    displayName: string
): ForwardRefExoticComponent<PropsWithoutRef<TProps> & RefAttributes<TElement>> => {
    const renderField: ForwardRefRenderFunction<TElement, PropsWithoutRef<TProps>> = ({ label, ...rest }, ref) =>
        isNullish(label)
            ? (
                <WithoutLabel
                    {...rest}

                    ref={ref}
                    label={label}
                />
            )
            : (
                <WithLabel
                    {...rest}

                    ref={ref}
                    label={label}
                />
            );

    const Field = forwardRef(renderField);

    Field.displayName = displayName;

    return Field;
};
