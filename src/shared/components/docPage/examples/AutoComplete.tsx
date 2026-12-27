import { AutoComplete } from "@bodynarf/react.components";
import type { DemoProps } from "../configs";

const Example = ({ values, report }: DemoProps) => {
    return (
        <AutoComplete
            label={{ caption: "Assignee" }}
            placeholder={String(values.placeholder)}
            clearable={!!values.clearable}
            items={[
                { id: "1", label: "Ada" },
                { id: "2", label: "Alan" }
            ]}
            onSelect={(v) => report("onSelect", v)}
        />
    );
};
export default Example;
