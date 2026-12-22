import {
    type ComponentType,
    type ForwardRefExoticComponent,
    type ForwardedRef,
    type PropsWithoutRef,
    type RefAttributes,
    forwardRef
} from "react";

import { ElementSize, type LabelConfiguration } from "@bbr/types";
import { useStableId } from "@bbr/hooks";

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
const getLabelSize = (props: object): ElementSize => (props as { size?: ElementSize }).size ?? ElementSize.Normal;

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
    const RoutedField = forwardRef<TElement, TProps>(function RoutedField(props: PropsWithoutRef<TProps>, ref: ForwardedRef<TElement>) {
        const { id, label, ...rest } = props;
        const elementId = useStableId(id);

        return (
            <ComponentWithLabel label={label} id={elementId} size={getLabelSize(rest)} wrapperClassName={wrapperClassName}>
                <Field
                    {...(rest as unknown as Omit<TProps, "label">)}

                    ref={ref}
                    id={elementId}
                />
            </ComponentWithLabel>
        );
    });

    RoutedField.displayName = displayName;

    return RoutedField;
};
