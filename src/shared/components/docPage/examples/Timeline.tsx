import { Timeline } from "@bodynarf/react.components";
import type { DemoProps } from "../configs";

const Example = ({ values }: DemoProps) => {
    return (
        <Timeline
            items={[
                { id: "1", title: "Created" },
                { id: "2", title: "Reviewed" }
            ]}
            leftAligned={!!values.leftAligned}
            hollow={!!values.hollow}
        />
    );
};
export default Example;
