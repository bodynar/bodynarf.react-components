import { Skeleton } from "@bodynarf/react.components";
import type { DemoProps } from "../configs";

const Example = ({ values }: DemoProps) => {
    return (
        <div style={{ width: "100%" }}>
            <Skeleton.Text lines={Math.max(1, +values.lines)} />
        </div>
    );
};
export default Example;
