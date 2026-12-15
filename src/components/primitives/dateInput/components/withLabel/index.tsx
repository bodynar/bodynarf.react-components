import { forwardRef } from "react";

import { ElementSize, LabeledElement } from "@bbr/types";
import { useStableId } from "@bbr/hooks";
import ComponentWithLabel from "@bbr/internalComponent/componentWithLabel";

import { DateInputProps } from "../..";
import DateInputField from "../field";

/** Props of the date input with a label */
type DateInputWithLabelProps = Omit<DateInputProps, "label"> & LabeledElement;

/** Date input with a describing label */
const DateInputWithLabel = forwardRef<HTMLInputElement, DateInputWithLabelProps>(function DateInputWithLabel({ id, size = ElementSize.Normal, label, ...props }, ref) {
    const elementId = useStableId(id);

    return (
        <ComponentWithLabel
            size={size}
            label={label}
            id={elementId}
        >
            <DateInputField
                {...props}

                ref={ref}
                size={size}
                id={elementId}
            />
        </ComponentWithLabel>
    );
});

export default DateInputWithLabel;
