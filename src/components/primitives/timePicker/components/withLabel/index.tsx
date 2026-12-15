import { forwardRef } from "react";

import { ElementSize, LabeledElement } from "@bbr/types";
import { useStableId } from "@bbr/hooks";
import ComponentWithLabel from "@bbr/internalComponent/componentWithLabel";

import { TimePickerProps } from "../..";
import TimePickerField from "../field";

/** Props of the time picker with a label */
type TimePickerWithLabelProps = Omit<TimePickerProps, "label"> & LabeledElement;

/** Time picker with a describing label */
const TimePickerWithLabel = forwardRef<HTMLInputElement, TimePickerWithLabelProps>(function TimePickerWithLabel({ id, size = ElementSize.Normal, label, ...props }, ref) {
    const elementId = useStableId(id);

    return (
        <ComponentWithLabel
            size={size}
            label={label}
            id={elementId}
        >
            <TimePickerField
                {...props}

                ref={ref}
                size={size}
                id={elementId}
            />
        </ComponentWithLabel>
    );
});

export default TimePickerWithLabel;
