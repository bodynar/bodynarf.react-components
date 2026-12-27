import { DateRangePicker } from "@bodynarf/react.components";
import type { DemoProps } from "../configs";

const Example = ({ values, report }: DemoProps) => {
    return (
        <DateRangePicker
            asPopover
            locale={String(values.locale)}
            disabled={!!values.disabled}
            onChange={(range) => report("onChange", range)}
        />
    );
};
export default Example;
