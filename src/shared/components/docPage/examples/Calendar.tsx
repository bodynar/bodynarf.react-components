import { Calendar } from "@bodynarf/react.components";
import { useState } from "react";
import type { DemoProps } from "../configs";

const Example = ({ values }: DemoProps) => {
    const [date, setDate] = useState<Date | undefined>(new Date(2026, 0, 10));
    return (
        <Calendar
            value={date}
            locale={String(values.locale)}
            disabled={!!values.disabled}
            minDate={values.limits ? new Date(2026, 0, 1) : undefined}
            maxDate={values.limits ? new Date(2026, 0, 25) : undefined}
            onChange={setDate}
        />
    );
};
export default Example;
