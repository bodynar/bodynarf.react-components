import { ToggleButton } from "@bodynarf/react.components";
import type { DemoProps } from "../configs";

const Example = ({ values, report }: DemoProps) => {
    return (
        <ToggleButton
            caption={String(values.caption)}
            rounded={!!values.rounded}
            disabled={!!values.disabled}
            onToggle={(active) => report("onToggle", active)}
        />
    );
};
export default Example;
