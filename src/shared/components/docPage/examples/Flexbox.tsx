import { Flexbox } from "@bodynarf/react.components";
import type { DemoProps } from "../configs";

const Example = ({ values }: DemoProps) => {
    return (
        <Flexbox gap={+values.gap} direction={values.direction === "column" ? "column" : "row"}>
            <span>First</span>
            <span>Second</span>
        </Flexbox>
    );
};
export default Example;
