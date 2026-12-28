import { Dropzone } from "@bodynarf/react.components";
import type { DemoProps } from "../configs";

const Example = ({ values, report }: DemoProps) => {
    return (
        <Dropzone
            text={String(values.text)}
            multiple={!!values.multiple}
            disabled={!!values.disabled}
            onValueChange={(files) => report("onValueChange", files.length)}
        />
    );
};
export default Example;
