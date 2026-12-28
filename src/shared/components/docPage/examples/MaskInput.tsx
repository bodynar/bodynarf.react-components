import { MaskInput } from "@bodynarf/react.components";
import type { DemoProps } from "../configs";

const Example = ({ values, report }: DemoProps) => {
    return (
        <MaskInput
            mask={String(values.mask)}
            label={{ caption: "Code" }}
            disabled={!!values.disabled}
            onRawValueChange={(v) => report("onRawValueChange", v)}
        />
    );
};
export default Example;
