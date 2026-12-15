import { forwardRef } from "react";

import { LabeledElement } from "@bbr/types";
import { useStableId } from "@bbr/hooks";

import { DateInputProps } from "../..";
import DateInputField from "../field";

/** Props of the date input without a label */
type DateInputWithoutLabelProps = Omit<DateInputProps, "label"> & Partial<LabeledElement>;

/** Date input without a label */
const DateInputWithoutLabel = forwardRef<HTMLInputElement, DateInputWithoutLabelProps>(function DateInputWithoutLabel({ id, ...props }, ref) {
    const elementId = useStableId(id);

    return (
        <DateInputField
            {...props}

            ref={ref}
            id={elementId}
        />
    );
});

export default DateInputWithoutLabel;
