import { Center } from "@bodynarf/react.components";
import type { DemoProps } from "../configs";

const Example = ({ values }: DemoProps) => {
    return (
        <div style={{ height: 140, width: "100%" }}>
            <Center axis={values.axis as "both" | "vertical" | "horizontal"}>Center</Center>
        </div>
    );
};
export default Example;
