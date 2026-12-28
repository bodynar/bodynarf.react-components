import { Stat } from "@bodynarf/react.components";
import type { DemoProps } from "../configs";

const Example = ({ values }: DemoProps) => {
    return <Stat label={String(values.label)} value={+values.value} loading={!!values.loading} />;
};
export default Example;
