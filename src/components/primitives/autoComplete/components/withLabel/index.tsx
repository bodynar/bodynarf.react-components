import { forwardRef } from "react";

import { ElementSize, LabeledElement } from "@bbr/types";
import { useStableId } from "@bbr/hooks";
import ComponentWithLabel from "@bbr/internalComponent/componentWithLabel";

import { AutoCompleteProps } from "../..";
import AutoCompleteField from "../field";

/** Props of the autocomplete with a label */
type AutoCompleteWithLabelProps = Omit<AutoCompleteProps, "label"> & LabeledElement;

/** AutoComplete with a describing label */
const AutoCompleteWithLabel = forwardRef<HTMLInputElement, AutoCompleteWithLabelProps>(function AutoCompleteWithLabel({ id, size = ElementSize.Normal, label, ...props }, ref) {
    const elementId = useStableId(id);

    return (
        <ComponentWithLabel
            size={size}
            label={label}
            id={elementId}
        >
            <AutoCompleteField
                {...props}

                ref={ref}
                size={size}
                id={elementId}
            />
        </ComponentWithLabel>
    );
});

export default AutoCompleteWithLabel;
