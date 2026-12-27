import { Tag } from "@bodynarf/react.components";
import type { DemoProps } from "../configs";

const Example = ({ values }: DemoProps) => {
    return <Tag content={String(values.content)} rounded={!!values.rounded} outlined={!!values.outlined} />;
};
export default Example;
