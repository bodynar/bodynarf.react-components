import { RadioGroup } from "@bodynarf/react.components";
import type { DemoProps } from "../configs";

const Example = ({ values, report }: DemoProps) => {
    return (
        <RadioGroup
            label="Plan"
            items={["Basic", "Plus"].map((id) => ({ id, value: id, displayValue: id }))}
            horizontal={!!values.horizontal}
            disabled={!!values.disabled}
            onValueChange={(value) => report("onValueChange", value)}
        />
    );
};
export default Example;
