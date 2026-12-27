import { SegmentedControl } from "@bodynarf/react.components";
import { useState } from "react";
import type { DemoProps } from "../configs";

const Example = ({ values }: DemoProps) => {
    const [period, setPeriod] = useState("Day");
    return (
        <SegmentedControl
            options={["Day", "Week"].map((label) => ({ label, value: label }))}
            fullWidth={!!values.fullWidth}
            disabled={!!values.disabled}
            value={period}
            onChange={setPeriod}
        />
    );
};
export default Example;
