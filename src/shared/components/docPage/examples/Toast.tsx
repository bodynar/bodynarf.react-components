import { Toast } from "@bodynarf/react.components";
import type { DemoProps } from "../configs";

const Example = ({ values }: DemoProps) => {
    return (
        <Toast fixed={false} closable={!!values.closable}>
            {String(values.children)}
        </Toast>
    );
};
export default Example;
