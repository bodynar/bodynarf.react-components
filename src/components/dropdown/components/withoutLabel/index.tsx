import { forwardRef } from "react";

import { LabeledElement } from "@bbr/types";
import { useStableId } from "@bbr/hooks";

import { DropdownProps } from "../..";
import DropdownField from "../field";

/** Props of the dropdown without a label */
type DropdownWithoutLabelProps = Omit<DropdownProps, "label"> & Partial<LabeledElement>;

/** Dropdown without a label */
const DropdownWithoutLabel = forwardRef<HTMLElement, DropdownWithoutLabelProps>(function DropdownWithoutLabel({ id, ...props }, ref) {
    const elementId = useStableId(id);

    return (
        <div className="bbr-field field">
            <DropdownField
                {...props}

                ref={ref}
                id={elementId}
            />
        </div>
    );
});

export default DropdownWithoutLabel;
