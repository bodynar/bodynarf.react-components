import { TimePicker } from "@bodynarf/react.components";
import type { DemoProps } from "../configs";

const Example = ({ values, report }: DemoProps) => {
    return (
        <TimePicker
            label={{ caption: "Time" }}
            showSeconds={!!values.showSeconds}
            clearable={!!values.clearable}
            onValueChange={(v) => report("onValueChange", v)}
        />
    );
};
export default Example;
