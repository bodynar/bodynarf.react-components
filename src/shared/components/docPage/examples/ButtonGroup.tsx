import { ButtonGroup } from "@bodynarf/react.components";
import type { DemoProps } from "../configs";

const Example = ({ values, report }: DemoProps) => {
    return (
        <ButtonGroup
            items={["One", "Two"].map((caption) => ({ caption, onClick: () => report("onClick", caption) }))}
            vertical={!!values.vertical}
            rounded={!!values.rounded}
        />
    );
};
export default Example;
