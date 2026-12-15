import { forwardRef } from "react";

import { ElementSize, LabeledElement } from "@bbr/types";
import { useStableId } from "@bbr/hooks";
import ComponentWithLabel from "@bbr/internalComponent/componentWithLabel";

import { MultiselectProps } from "../..";
import MultiselectField from "../field";

/** Props of the multiselect with a label */
type MultiselectWithLabelProps = Omit<MultiselectProps, "label"> & LabeledElement;

/** Multiselect with a describing label */
const MultiselectWithLabel = forwardRef<HTMLElement, MultiselectWithLabelProps>(function MultiselectWithLabel({ id, label, ...props }, ref) {
    const elementId = useStableId(id);

    return (
        <ComponentWithLabel
            label={label}
            id={elementId}
            size={ElementSize.Normal}
        >
            <MultiselectField
                {...props}

                ref={ref}
                id={elementId}
            />
        </ComponentWithLabel>
    );
});

export default MultiselectWithLabel;
