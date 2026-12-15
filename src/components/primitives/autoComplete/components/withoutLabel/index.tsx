import { forwardRef } from "react";

import { LabeledElement } from "@bbr/types";
import { useStableId } from "@bbr/hooks";

import { AutoCompleteProps } from "../..";
import AutoCompleteField from "../field";

/** Props of the autocomplete without a label */
type AutoCompleteWithoutLabelProps = Omit<AutoCompleteProps, "label"> & Partial<LabeledElement>;

/** AutoComplete without a label */
const AutoCompleteWithoutLabel = forwardRef<HTMLInputElement, AutoCompleteWithoutLabelProps>(function AutoCompleteWithoutLabel({ id, ...props }, ref) {
    const elementId = useStableId(id);

    return (
        <div className="bbr-field field">
            <AutoCompleteField
                {...props}

                ref={ref}
                id={elementId}
            />
        </div>
    );
});

export default AutoCompleteWithoutLabel;
