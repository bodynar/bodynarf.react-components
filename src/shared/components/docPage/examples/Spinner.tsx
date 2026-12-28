import { Spinner } from "@bodynarf/react.components";
import type { DemoProps } from "../configs";

const Example = ({ values }: DemoProps) => {
    return (
        <Spinner visible={!!values.visible} overlay={false}>
            Working
        </Spinner>
    );
};
export default Example;
