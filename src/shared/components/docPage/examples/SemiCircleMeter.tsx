import { SemiCircleMeter } from "@bodynarf/react.components";
import type { DemoProps } from "../configs";

const Example = ({ values }: DemoProps) => {
    return <SemiCircleMeter value={+values.value} />;
};
export default Example;
