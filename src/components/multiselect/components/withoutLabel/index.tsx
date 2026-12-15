import { forwardRef } from "react";

import { LabeledElement } from "@bbr/types";
import { useStableId } from "@bbr/hooks";

import { MultiselectProps } from "../..";
import MultiselectField from "../field";

/** Props of the multiselect without a label */
type MultiselectWithoutLabelProps = Omit<MultiselectProps, "label"> & Partial<LabeledElement>;

/** Multiselect without a label */
const MultiselectWithoutLabel = forwardRef<HTMLElement, MultiselectWithoutLabelProps>(function MultiselectWithoutLabel({ id, ...props }, ref) {
    const elementId = useStableId(id);

    return (
        <div className="bbr-field field">
            <MultiselectField
                {...props}

                ref={ref}
                id={elementId}
            />
        </div>
    );
});

export default MultiselectWithoutLabel;
