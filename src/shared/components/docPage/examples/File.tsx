import { File } from "@bodynarf/react.components";
import type { DemoProps } from "../configs";

const Example = ({ values, report }: DemoProps) => {
    return (
        <File
            placeholder={String(values.placeholder)}
            boxed={!!values.boxed}
            disabled={!!values.disabled}
            onValueChange={(file) => report("onValueChange", file?.size)}
        />
    );
};
export default Example;
