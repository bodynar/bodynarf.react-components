import { Space } from "@bodynarf/react.components";
import type { DemoProps } from "../configs";

const Example = ({ values }: DemoProps) => {
    return (
        <div>
            Before
            <Space h={+values.h} />
            After
        </div>
    );
};
export default Example;
