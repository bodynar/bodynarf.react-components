import { forwardRef } from "react";

import { LabeledElement } from "@bbr/types";
import { useStableId } from "@bbr/hooks";

import { TimePickerProps } from "../..";
import TimePickerField from "../field";

/** Props of the time picker without a label */
type TimePickerWithoutLabelProps = Omit<TimePickerProps, "label"> & Partial<LabeledElement>;

/** Time picker without a label */
const TimePickerWithoutLabel = forwardRef<HTMLInputElement, TimePickerWithoutLabelProps>(function TimePickerWithoutLabel({ id, ...props }, ref) {
    const elementId = useStableId(id);

    return (
        <div className="bbr-field field">
            <TimePickerField
                {...props}

                ref={ref}
                id={elementId}
            />
        </div>
    );
});

export default TimePickerWithoutLabel;
