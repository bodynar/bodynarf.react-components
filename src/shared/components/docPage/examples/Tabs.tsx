import { Tabs } from "@bodynarf/react.components";
import type { DemoProps } from "../configs";

const Example = ({ values, report }: DemoProps) => {
    return (
        <Tabs
            fullWidth={!!values.fullWidth}
            items={[
                { id: "first", caption: "Files" },
                { id: "second", caption: "History" }
            ]}
            defaultActive={{ id: "first", caption: "Files" }}
            onActiveItemChange={(id) => report("onActiveItemChange", id)}
        />
    );
};
export default Example;
