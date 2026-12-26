import {
    type ComponentType,
    type ForwardRefExoticComponent,
    type ForwardRefRenderFunction,
    type ForwardedRef,
    type PropsWithoutRef,
    type RefAttributes,
    forwardRef
} from "react";

import { isNullish } from "@bodynarf/utils";

import type { LabeledElement } from "@bbr/types";

/** Props of the component the router renders: the rest of the field props, the `ref` and, when set, the label */
type InnerProps<TProps, TElement extends HTMLElement> = PropsWithoutRef<Omit<TProps, "label">> &
    Partial<LabeledElement> &
    RefAttributes<TElement>;

/**
 * Props for the component the router renders.
 * TypeScript cannot prove that a generic object without the label equals `Omit` of it
 */
const getInnerProps = <TElement extends HTMLElement, TProps>(
    rest: object,
    ref: ForwardedRef<TElement>,
    label?: LabeledElement["label"]
): InnerProps<TProps, TElement> => ({ ...rest, label, ref }) as unknown as InnerProps<TProps, TElement>;

/**
 * Creates a field component that renders `WithLabel` or `WithoutLabel` depending on whether
 * the `label` prop is set, and hands the `ref` over to the field element of either
 *
 * @param WithoutLabel - Component rendered when `label` is absent; it receives no `label`
 * @param WithLabel    - Component rendered when `label` is present
 * @param displayName  - Name of the field for React DevTools
 * @returns A single component with the props of the field and a `ref`
 */
export const createLabelRouter = <TProps extends Partial<LabeledElement>, TElement extends HTMLElement = HTMLElement>(
    WithoutLabel: ComponentType<PropsWithoutRef<Omit<TProps, "label">> & RefAttributes<TElement>>,
    WithLabel: ComponentType<PropsWithoutRef<Omit<TProps, "label"> & LabeledElement> & RefAttributes<TElement>>,
    displayName: string
): ForwardRefExoticComponent<PropsWithoutRef<TProps> & RefAttributes<TElement>> => {
    const renderField: ForwardRefRenderFunction<TElement, PropsWithoutRef<TProps>> = ({ label, ...rest }, ref) =>
        isNullish(label) ? (
            <WithoutLabel {...getInnerProps<TElement, TProps>(rest, ref)} />
        ) : (
            <WithLabel
                {...(getInnerProps<TElement, TProps>(rest, ref, label) as unknown as PropsWithoutRef<
                    Omit<TProps, "label"> & LabeledElement
                > &
                    RefAttributes<TElement>)}
            />
        );

    const Field = forwardRef(renderField);

    Field.displayName = displayName;

    return Field;
};
