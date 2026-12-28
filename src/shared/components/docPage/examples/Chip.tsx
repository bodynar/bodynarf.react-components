import { Chip } from "@bodynarf/react.components";
import type { DemoProps } from "../configs";

const Example = ({ values }: DemoProps) => {
    return <Chip content={String(values.content)} rounded={!!values.rounded} />;
};
export default Example;
