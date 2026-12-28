import { Multiselect } from "@bodynarf/react.components";
import type { DemoProps } from "../configs";

const Example = ({ values, report }: DemoProps) => {
    return (
        <Multiselect
            label={{ caption: "Team" }}
            searchable={!!values.searchable}
            disabled={!!values.disabled}
            items={["Ada", "Eve"].map((id) => ({ id, value: id, displayValue: id, selected: false }))}
            onChange={(item, selected) => report("onChange", item, selected)}
        />
    );
};
export default Example;
