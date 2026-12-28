import { FloatButton } from "@bodynarf/react.components";
import type { DemoProps } from "../configs";

const Example = ({ values, report }: DemoProps) => {
    return (
        <FloatButton caption={String(values.caption)} disabled={!!values.disabled} onClick={() => report("onClick")} />
    );
};
export default Example;
