import { DateInput } from "@bodynarf/react.components";
import type { DemoProps } from "../configs";

const Example = ({ values, report }: DemoProps) => {
    return (
        <DateInput
            label={{ caption: "Start date" }}
            locale={String(values.locale)}
            disabled={!!values.disabled}
            onValueChange={(v) => report("onValueChange", v)}
        />
    );
};
export default Example;
