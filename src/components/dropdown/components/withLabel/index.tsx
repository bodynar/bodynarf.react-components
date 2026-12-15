import { forwardRef } from "react";

import { ElementSize, LabeledElement } from "@bbr/types";
import { useStableId } from "@bbr/hooks";
import ComponentWithLabel from "@bbr/internalComponent/componentWithLabel";

import { DropdownProps } from "../..";
import DropdownField from "../field";

/** Props of the dropdown with a label */
type DropdownWithLabelProps = Omit<DropdownProps, "label"> & LabeledElement;

/** Dropdown with a describing label */
const DropdownWithLabel = forwardRef<HTMLElement, DropdownWithLabelProps>(function DropdownWithLabel({ id, label, ...props }, ref) {
    const elementId = useStableId(id);

    return (
        <ComponentWithLabel
            label={label}
            id={elementId}
            size={ElementSize.Normal}
        >
            <DropdownField
                {...props}

                ref={ref}
                id={elementId}
            />
        </ComponentWithLabel>
    );
});

export default DropdownWithLabel;
