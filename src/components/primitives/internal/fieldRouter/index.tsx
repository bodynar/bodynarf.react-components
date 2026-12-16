import { ComponentType, ForwardRefExoticComponent, ForwardedRef, PropsWithoutRef, RefAttributes, forwardRef } from "react";

import { isNullish } from "@bodynarf/utils";

import { ElementSize, LabelConfiguration, LabeledElement } from "@bbr/types";
import { useStableId } from "@bbr/hooks";
import { createLabelRouter } from "@bbr/utils";

import ComponentWithLabel from "../componentWithLabel";

/** Props of every field built by {@link createFieldRouter}: the router reads them itself */
type RoutedProps = {
    /** Identifier of the field element: the label and the hint refer to it */
    id?: string;

    /** Label configuration. Without it the field is rendered alone */
    label?: LabelConfiguration;
};

/**
 * Props of the field {@link createFieldRouter} renders: those of the resulting component,
 * with the identifier always set and without the label, which the router renders
 */
export type RoutedFieldProps<TProps> = Omit<TProps, "label"> & {
    /** Identifier of the field element: always set by the router */
    id: string;
};

/** Options of {@link createFieldRouter} */
export type FieldRouterOptions = {
    /**
     * Class names of the container around the field without a label.
     * Omitted — the field is rendered as is
     */
    wrapperClassName?: string;
};

/** Size of the label: the size of the field, the normal one when the field has no size */
const getLabelSize = (props: object): ElementSize =>
    (props as { size?: ElementSize }).size ?? ElementSize.Normal;

/**
 * Creates a field component with one body for both layouts: with the `label` prop it is
 * rendered under (or beside) the label, without it — alone, in the given container.
 * The `ref` is handed over to the field element, the identifier of the element is stable
 * between renders when omitted
 *
 * @param Field - The body of the field: everything but the label and its container
 * @param displayName - Name of the field for React DevTools
 * @param options - Container of the field without a label
 * @returns A single component with the props of the field and a `ref`
 */
export const createFieldRouter = <TProps extends RoutedProps, TElement extends HTMLElement = HTMLElement>(
    Field: ComponentType<RoutedFieldProps<TProps> & RefAttributes<TElement>>,
    displayName: string,
    { wrapperClassName }: FieldRouterOptions = {}
): ForwardRefExoticComponent<PropsWithoutRef<TProps> & RefAttributes<TElement>> => {
    const WithLabel = forwardRef<TElement, Omit<TProps, "label"> & LabeledElement>(function FieldWithLabel(props: PropsWithoutRef<Omit<TProps, "label"> & LabeledElement>, ref: ForwardedRef<TElement>) {
        // TypeScript cannot look into the generic props to pick the keys out of them
        const { id, label, ...rest } = props as unknown as Omit<TProps, "label"> & LabeledElement;
        const elementId = useStableId(id);

        return (
            <ComponentWithLabel
                label={label}
                id={elementId}
                size={getLabelSize(rest)}
            >
                <Field
                    {...(rest as unknown as Omit<TProps, "label">)}

                    ref={ref}
                    id={elementId}
                />
            </ComponentWithLabel>
        );
    });

    const WithoutLabel = forwardRef<TElement, Omit<TProps, "label">>(function FieldWithoutLabel(props: PropsWithoutRef<Omit<TProps, "label">>, ref: ForwardedRef<TElement>) {
        const { id, ...rest } = props as unknown as Omit<TProps, "label">;
        const elementId = useStableId(id);

        const field = (
            <Field
                {...(rest as unknown as Omit<TProps, "label">)}

                ref={ref}
                id={elementId}
            />
        );

        if (isNullish(wrapperClassName)) {
            return field;
        }

        return (
            <div className={wrapperClassName}>
                {field}
            </div>
        );
    });

    return createLabelRouter<TProps, TElement>(WithoutLabel, WithLabel, displayName);
};
