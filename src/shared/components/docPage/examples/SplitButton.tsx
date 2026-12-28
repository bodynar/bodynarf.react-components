import { SplitButton } from "@bodynarf/react.components";
import type { DemoProps } from "../configs";

const Example = ({ values, report }: DemoProps) => {
    return (
        <SplitButton
            caption={String(values.caption)}
            rounded={!!values.rounded}
            onClick={() => report("onClick")}
            actions={[{ id: "copy", caption: "Save copy", onClick: () => report("onClick", "copy") }]}
        />
    );
};
export default Example;
