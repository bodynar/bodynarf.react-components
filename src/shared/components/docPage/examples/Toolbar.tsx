import { Toolbar } from "@bodynarf/react.components";
import type { DemoProps } from "../configs";

const Example = ({ values, report }: DemoProps) => {
    return (
        <Toolbar ariaLabel="Actions" withBorder={!!values.withBorder}>
            <button type="button" onClick={() => report("onClick", "Copy")}>
                Copy
            </button>
            <Toolbar.Divider />
            <button type="button" onClick={() => report("onClick", "Paste")}>
                Paste
            </button>
        </Toolbar>
    );
};
export default Example;
